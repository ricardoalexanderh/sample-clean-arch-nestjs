import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { Type } from 'class-transformer';
import { User } from '@Application/common/dtos/user.dto';

export class UserRequestParam {
  @Type(() => User)
  @IsNotEmpty()
  user: User;
}
