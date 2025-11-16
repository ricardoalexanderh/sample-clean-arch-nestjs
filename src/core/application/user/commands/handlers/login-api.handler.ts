import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { LoginApiCommand } from '@Application/user/commands/impl/login-api.command';
import { AuthService } from '@Application/common/interfaces/auth.service';

@CommandHandler(LoginApiCommand)
export class LoginApiHandler implements ICommandHandler<LoginApiCommand> {
  constructor(private readonly authService: AuthService) {}

  async execute(command: LoginApiCommand) {
    const { mobilePhone, password } = command.loginApiCommandParameter;

    return this.authService.login(mobilePhone, password);
  }
}
