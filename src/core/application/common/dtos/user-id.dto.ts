import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';

export class UserId {
  @Type(() => Number)
  @IsNotEmpty()
  @IsNumeric()
  userId: number;
}
