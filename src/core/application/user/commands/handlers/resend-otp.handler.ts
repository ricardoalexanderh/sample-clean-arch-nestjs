import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { OtpService } from '@Application/common/interfaces/otp.service';
import { ResendOtpCommand } from '@Application/user/commands/impl/resend-otp.command';

@CommandHandler(ResendOtpCommand)
export class ResendOtpHandler implements ICommandHandler<ResendOtpCommand> {
  constructor(private readonly otpService: OtpService) {}

  async execute(command: ResendOtpCommand) {
    const { mobilePhone, name } = command.resendOtpCommandParameter;

    this.otpService.sendOtp(mobilePhone, name);
  }
}
