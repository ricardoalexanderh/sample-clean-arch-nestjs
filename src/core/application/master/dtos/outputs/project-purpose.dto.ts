import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose } from 'class-transformer';

export class ProjectPurposeDto extends AbstractDto {
  @Expose()
  id: number;

  @Expose()
  name: string;
}
