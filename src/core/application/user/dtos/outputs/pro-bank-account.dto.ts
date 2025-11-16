import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform } from 'class-transformer';

export class ProBankAccountDto extends AbstractDto {
  @Expose()
  bankAccountId: number;

  @Expose()
  bankId: number;

  @Transform(({ obj }) => {
    return 'bank' in obj && obj.bank && obj.bank.name ? obj.bank.name : '';
  })
  @Expose()
  bankName: string;

  @Transform(({ obj }) => {
    return 'bank' in obj && obj.bank && obj.bank.logoFile
      ? obj.bank.logoFile
      : '';
  })
  @Expose()
  icon: string;

  @Expose()
  accountName: string;

  @Expose()
  accountNumber: string;

  @Expose()
  branchCity: string;

  @Expose()
  isPrimary: boolean;
}
