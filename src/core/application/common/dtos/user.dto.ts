import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';

export class User {
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  userId: number;
  @IsNotEmpty()
  username: string;
  @IsNotEmpty()
  name: string;
}
