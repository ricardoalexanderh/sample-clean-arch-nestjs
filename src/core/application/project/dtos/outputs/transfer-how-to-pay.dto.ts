import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { HowToPay } from '@Application/common/dtos/how-to-pay.dto';
import { Expose, Type } from 'class-transformer';

export class TransferHowToPayDto extends AbstractDto {
  @Expose()
  @Default('')
  branch: string;

  @Expose()
  @Default('')
  accountNumber: string;

  @Expose()
  @Default('')
  accountName: string;

  @Expose()
  @Default(0)
  amount: number;

  @Type(() => HowToPay)
  @Expose()
  howToPay: HowToPay[];
}
