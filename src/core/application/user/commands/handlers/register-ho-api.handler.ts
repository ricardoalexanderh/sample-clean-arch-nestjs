import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { AuthService } from '@Application/common/interfaces/auth.service';
import { RegisterHOApiCommand } from '@Application/user/commands/impl/register-ho-api.command';

@CommandHandler(RegisterHOApiCommand)
export class RegisterHOApiHandler
  implements ICommandHandler<RegisterHOApiCommand>
{
  constructor(private readonly authService: AuthService) {}

  async execute(command: RegisterHOApiCommand) {
    const { name, email, mobilePhone, password } =
      command.registerHOApiCommandParameter;

    return this.authService.registerHomeOwner(
      name,
      mobilePhone,
      email,
      password,
    );
  }
}
