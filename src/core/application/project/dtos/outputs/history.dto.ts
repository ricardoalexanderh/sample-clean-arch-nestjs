import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose } from 'class-transformer';

export class HistoryDto extends AbstractDto {
  @Expose()
  title: string;

  @Expose({ name: 'description' })
  text: string;

  @Expose({ name: 'createdAt' })
  @Expose()
  dateTime: Date;
}
