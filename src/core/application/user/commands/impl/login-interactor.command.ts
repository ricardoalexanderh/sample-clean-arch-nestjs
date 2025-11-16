import { BaseCommand } from '@Application/common/base.command';
import { LoginDto } from '@Application/user/dtos/inputs/login.dto';

type LoginInteractorCommandParameter = LoginDto;

export class LoginInteractorCommand extends BaseCommand {
  constructor(
    readonly loginInteractorCommandParameter: LoginInteractorCommandParameter,
  ) {
    super();
  }
}
