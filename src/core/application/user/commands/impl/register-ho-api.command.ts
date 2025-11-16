import { BaseCommand } from '@Application/common/base.command';

type RegisterHOApiCommandParameter = {
  name: string;
  email: string;
  mobilePhone: string;
  password: string;
};

export class RegisterHOApiCommand extends BaseCommand {
  constructor(
    readonly registerHOApiCommandParameter: RegisterHOApiCommandParameter,
  ) {
    super();
  }
}
