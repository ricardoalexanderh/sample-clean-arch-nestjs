import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose } from 'class-transformer';

export class ProjectTypeDto extends AbstractDto {
  @Expose()
  id: number;

  @Expose()
  name: string;
}
