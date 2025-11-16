import { BaseCommand } from '@Application/common/base.command';
import { RegisterHODto } from '@Application/user/dtos/inputs/register-ho.dto';

type RegisterHOInteractorCommandParameter = RegisterHODto;

export class RegisterHOInteractorCommand extends BaseCommand {
  constructor(
    readonly registerHOInteractorCommandParameter: RegisterHOInteractorCommandParameter,
  ) {
    super();
  }
}
