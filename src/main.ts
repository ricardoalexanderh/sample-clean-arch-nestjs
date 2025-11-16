import { NestFactory } from '@nestjs/core';
import { AppModule } from 'app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { VersioningType } from '@nestjs/common';
import { I18nMiddleware, I18nValidationPipe } from 'nestjs-i18n';
import { ConfigService } from '@nestjs/config';
import { useContainer } from 'class-validator';
import { json } from 'express';
import * as firebase from 'firebase-admin';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  const configService = app.get(ConfigService);

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  //TODO: Disable for production
  //Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle(configService.get('app.name'))
    .setDescription(configService.get('app.description'))
    .setVersion(configService.get('app.version'))
    .addTag(configService.get('app.tag'))
    .addBearerAuth(
      {
        description: 'Default JWT Authorization',
        type: 'http',
        in: 'header',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  //const prismaRepository = app.get(PrismaRepository);
  //await prismaRepository.enableShutdownHooks(app);
  app.enableShutdownHooks();

  //Initialize Firebase
  const firebaseCredentials = JSON.parse(
    Buffer.from(
      configService.get<string>('firebase.credentialJson'),
      'base64',
    ).toString('utf8'),
  );
  firebase.initializeApp({
    credential: firebase.credential.cert(firebaseCredentials),
  });

  //Enable i18n
  app.use(I18nMiddleware);
  app.useGlobalPipes(new I18nValidationPipe());

  app.enableCors();

  app.use(json({ limit: '50mb' }));

  await app.listen(configService.get('app.port') || 3000);
}
bootstrap();
