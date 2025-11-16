import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { RefreshTokenDto } from '@Application/user/dtos/inputs/refresh-token.dto';

type RefreshTokenCommandParameter = UserId & RefreshTokenDto;

export class RefreshTokenCommand extends BaseCommand {
  constructor(
    readonly refreshTokenCommandParameter: RefreshTokenCommandParameter,
  ) {
    super();
  }
}
