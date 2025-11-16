import { BaseCommand } from '@Application/common/base.command';

type LoginApiCommandParameter = {
  mobilePhone: string;
  password: string;
};

export class LoginApiCommand extends BaseCommand {
  constructor(readonly loginApiCommandParameter: LoginApiCommandParameter) {
    super();
  }
}
