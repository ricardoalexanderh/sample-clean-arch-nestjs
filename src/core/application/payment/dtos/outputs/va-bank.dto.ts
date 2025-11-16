import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose } from 'class-transformer';

export class VABankDto extends AbstractDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose({ name: 'iconFile' })
  icon: string;
}
