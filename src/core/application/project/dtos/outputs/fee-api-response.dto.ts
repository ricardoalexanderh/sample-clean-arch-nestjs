import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose } from 'class-transformer';

export class FeeApiResponseDto extends AbstractDto {
  @Expose()
  feePercentage: number;
  @Expose()
  tier?: number;
}
