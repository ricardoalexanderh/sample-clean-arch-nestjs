import { BaseCommand } from '@Application/common/base.command';
import { ResendOtpDto } from '@Application/user/dtos/inputs/resend-otp.dto';

type ResendOtpCommandParameter = ResendOtpDto;

export class ResendOtpCommand extends BaseCommand {
  constructor(readonly resendOtpCommandParameter: ResendOtpCommandParameter) {
    super();
  }
}
