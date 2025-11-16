import { BaseCommand } from '@Application/common/base.command';

type SendOtpCommandParameter = {
  mobilePhone: string;
  name: string;
};

export class SendOtpCommand extends BaseCommand {
  constructor(readonly sendOtpCommandParameter: SendOtpCommandParameter) {
    super();
  }
}
