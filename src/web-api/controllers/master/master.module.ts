import { Module } from '@nestjs/common';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { GetAllBanksHandler } from '@Application/master/queries/handlers/get-all-banks.handler';
import { MasterController } from '@WebApi/controllers/master/master.controller';
import { CqrsModule } from '@nestjs/cqrs';
import { GetAllProjectPurposesHandler } from '@Application/master/queries/handlers/get-all-project-purposes.handler';
import { GetAllProjectTypesHandler } from '@Application/master/queries/handlers/get-all-project-types.handler';
import { GetAppVersionHandler } from '@Application/master/queries/handlers/get-app-version.handler';
import { LocalizationService } from '@Application/common/interfaces/localization.service';
import { I18nLocalizationService } from '@Infrastructure/services/i18n-localization.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { ClassTransformerMapperService } from '@Infrastructure/services/class-transformer-mapper.service';

export const CommandHandlers = [];
export const EventHandlers = [];
export const QueryHandlers = [
  GetAllProjectPurposesHandler,
  GetAllProjectTypesHandler,
  GetAllBanksHandler,
  GetAppVersionHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [MasterController],
  providers: [
    PrismaRepository,
    ...QueryHandlers,
    ...EventHandlers,
    ...CommandHandlers,
    {
      provide: LocalizationService,
      useClass: I18nLocalizationService,
    },
    {
      provide: MapperService,
      useClass: ClassTransformerMapperService,
    },
  ],
})
export class MasterModule {}
