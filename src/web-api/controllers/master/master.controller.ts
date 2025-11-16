import { QueryBus } from '@nestjs/cqrs';
import { Controller, Get } from '@nestjs/common';
import { GetAllBanksQuery } from '@Application/master/queries/impl/get-all-banks.query';
import { GetAllProjectPurposesQuery } from '@Application/master/queries/impl/get-all-project-purposes.query';
import { GetAllProjectTypesQuery } from '@Application/master/queries/impl/get-all-project-types.query';
import { GetAppVersionQuery } from '@Application/master/queries/impl/get-app-version.query';
import { Public } from '@WebApi/decorators/public.decorator';

@Controller('master')
export class MasterController {
  constructor(private readonly queryBus: QueryBus) {}

  @Public()
  @Get('banks')
  async getAllBanks() {
    return this.queryBus.execute(new GetAllBanksQuery({}));
  }

  @Public()
  @Get('project-purposes')
  async getAllProjectPurposes() {
    return this.queryBus.execute(new GetAllProjectPurposesQuery({}));
  }

  @Public()
  @Get('project-types')
  async getAllProjectTypes() {
    return this.queryBus.execute(new GetAllProjectTypesQuery({}));
  }

  @Public()
  @Get('app-version')
  async getAppVersion() {
    return this.queryBus.execute(new GetAppVersionQuery({}));
  }
}
