import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform } from 'class-transformer';

export class BankDto extends AbstractDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  @Transform(({ obj }) => {
    return 'transferAccount' in obj &&
      obj.transferAccount &&
      obj.transferAccount.length > 0
      ? true
      : false;
  })
  isTransferAvailable: boolean;

  @Expose()
  @Transform(({ obj }) => {
    return 'vaBank' in obj && obj.vaBank ? true : false;
  })
  isVAAvailable: boolean;

  @Expose()
  @Transform(({ obj }) => {
    return 'vaBank' in obj && obj.vaBank && obj.vaBank.iconFile ? obj.vaBank.iconFile : obj.logoFile;
  })
  icon: string;
}
