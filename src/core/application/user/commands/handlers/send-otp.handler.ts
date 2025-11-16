import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { SendOtpCommand } from '@Application/user/commands/impl/send-otp.command';
import { OtpService } from '@Application/common/interfaces/otp.service';

@CommandHandler(SendOtpCommand)
export class SendOtpHandler implements ICommandHandler<SendOtpCommand> {
  constructor(private readonly otpService: OtpService) {}

  async execute(command: SendOtpCommand) {
    const { mobilePhone, name } = command.sendOtpCommandParameter;

    this.otpService.sendOtp(mobilePhone, name);
  }
}
