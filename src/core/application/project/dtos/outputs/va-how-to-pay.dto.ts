import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { HowToPay } from '@Application/common/dtos/how-to-pay.dto';
import { Expose, Type } from 'class-transformer';

export class VaHowToPayDto extends AbstractDto {
  @Expose()
  @Default('')
  vaNumber: string;

  @Type(() => HowToPay)
  @Expose()
  howToPay: HowToPay[];
}
