import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose } from 'class-transformer';

export class VANumberDto extends AbstractDto {
  @Expose()
  vaNumber: string;
}
