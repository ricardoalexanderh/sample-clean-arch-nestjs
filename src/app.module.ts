import {
  Logger,
  MiddlewareConsumer,
  Module,
  NestMiddleware,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { UserModule } from '@WebApi/controllers/user/user.module';
import { ProjectModule } from '@WebApi/controllers/project/project.module';
import { MasterModule } from '@WebApi/controllers/master/master.module';
import { PaymentModule } from '@WebApi/controllers/payment/payment.module';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AllExceptionsFilter } from '@WebApi/exception-filters/all-exceptions.filter';
import { SuccessResponseTransformInterceptor } from '@WebApi/interceptors/success-response-transform.interceptor';
import { DecimalFormatInterceptor } from '@WebApi/interceptors/decimal-format.interceptor';
import * as path from 'path';
import { AcceptLanguageResolver, I18nModule, QueryResolver } from 'nestjs-i18n';
import { ConfigModule } from '@nestjs/config';
import arsitagApiConfig from '@WebApi/config/arsitag-api.config';
import firebaseConfig from '@WebApi/config/firebase.config';
import qiscusApiConfig from '@WebApi/config/qiscus-api.config';
import xenditApiConfig from '@WebApi/config/xendit-api.config';
import verihubsApiConfig from '@WebApi/config/verihubs-api.config';
import appConfig from '@WebApi/config/app.config';
import { ValidationExceptionFilter } from '@WebApi/exception-filters/validation-exception.filter';
import { JwtAuthGuard } from '@WebApi/guards/jwt-auth.guard';
import awsS3Config from '@WebApi/config/aws-s3.config';
import { json, urlencoded } from 'express';
import { Request, Response, NextFunction } from 'express';
import { TrimStringPipe } from '@WebApi/pipes/trim-string.pipe';
import gcpConfig from '@WebApi/config/gcp.config';
import mailchimpMandrillConfig from '@WebApi/config/mailchimp-mandrill.config';

class JsonBodyParserMiddleware implements NestMiddleware {
  use = json({ limit: '20mb' });
}

class UrlEncodedParserMiddleware implements NestMiddleware {
  use = urlencoded({ extended: true });
}

class RequestLoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    Logger.log(`HTTP Request:`, {
      headers: req.headers,
      body: req.body,
      originalUrl: req.originalUrl,
    });

    //getResponseLog(res);

    if (next) {
      next();
    }
  }
}

const getResponseLog = (res: Response) => {
  const rawResponse = res.write;
  const rawResponseEnd = res.end;

  let chunkBuffers = [];

  res.write = (...chunks) => {
    const resArgs = [];
    for (let i = 0; i < chunks.length; i++) {
      if (chunks[i]) resArgs[i] = Buffer.from(chunks[i]);

      if (!chunks[i]) {
        res.once('drain', res.write);
        --i;
      }
    }

    if (Buffer.concat(resArgs)?.length) {
      chunkBuffers = [...chunkBuffers, ...resArgs];
    }

    return rawResponse.apply(res, resArgs);
  };

  res.end = (...chunks) => {
    const resArgs = [];
    for (let i = 0; i < chunks.length; i++) {
      if (chunks[i]) resArgs[i] = Buffer.from(chunks[i]);
    }

    if (Buffer.concat(resArgs)?.length) {
      chunkBuffers = [...chunkBuffers, ...resArgs];
    }

    const body = Buffer.concat(chunkBuffers).toString('utf8');

    const responseLog = {
      response: {
        statusCode: res.statusCode,
        body: JSON.parse(body) || body || {},
        headers: res.getHeaders(),
      },
    };

    Logger.log('HTTP Response: ', responseLog);

    rawResponseEnd.apply(res, resArgs);
    return responseLog as unknown as Response;
  };
};

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '/web-api/i18n/'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
      ],
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        arsitagApiConfig,
        qiscusApiConfig,
        xenditApiConfig,
        verihubsApiConfig,
        awsS3Config,
        firebaseConfig,
        gcpConfig,
        mailchimpMandrillConfig,
      ],
      //envFilePath: [`${process.cwd()}/.env.${process.env.NODE_ENV}`],
    }),
    UserModule,
    ProjectModule,
    MasterModule,
    PaymentModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_FILTER,
      useClass: ValidationExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: SuccessResponseTransformInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: DecimalFormatInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_PIPE,
      useClass: TrimStringPipe,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(
        JsonBodyParserMiddleware,
        UrlEncodedParserMiddleware,
        RequestLoggerMiddleware,
      )
      .forRoutes({
        path: '*',
        method: RequestMethod.ALL,
      });
  }
}
