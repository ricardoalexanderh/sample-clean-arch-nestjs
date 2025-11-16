import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { LogoutDto } from '@Application/user/dtos/inputs/logout.dto';

type LogoutCommandParameter = UserId & LogoutDto;

export class LogoutCommand extends BaseCommand {
  constructor(readonly logoutCommandParameter: LogoutCommandParameter) {
    super();
  }
}
