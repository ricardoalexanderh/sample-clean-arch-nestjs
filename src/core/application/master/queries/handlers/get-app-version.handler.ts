import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ConfigService } from '@nestjs/config';
import { GetAppVersionQuery } from '@Application/master/queries/impl/get-app-version.query';
import { AppVersionDto, PlatformVersionDto } from '@Application/master/dtos/outputs/app-version.dto';

@QueryHandler(GetAppVersionQuery)
export class GetAppVersionHandler implements IQueryHandler<GetAppVersionQuery> {
  constructor(private readonly configService: ConfigService) {}

  async execute(query: GetAppVersionQuery): Promise<AppVersionDto> {
    const iosVersion = this.configService.get<string>('app.iosAppVersion', '1.0.0');
    const androidVersion = this.configService.get<string>('app.androidAppVersion', '1.0.0');
    const iosMajorUpdate = this.configService.get<boolean>('app.iosMajorUpdate', false);
    const androidMajorUpdate = this.configService.get<boolean>('app.androidMajorUpdate', false);

    return {
      ios: {
        version: iosVersion,
        isMajorUpdate: iosMajorUpdate,
      } as PlatformVersionDto,
      android: {
        version: androidVersion,
        isMajorUpdate: androidMajorUpdate,
      } as PlatformVersionDto,
    } as AppVersionDto;
  }
}