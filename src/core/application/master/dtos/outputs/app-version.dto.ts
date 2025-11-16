import { Expose } from 'class-transformer';

export class AppVersionDto {
  @Expose()
  ios: PlatformVersionDto;

  @Expose()
  android: PlatformVersionDto;
}

export class PlatformVersionDto {
  @Expose()
  version: string;

  @Expose()
  isMajorUpdate: boolean;
}