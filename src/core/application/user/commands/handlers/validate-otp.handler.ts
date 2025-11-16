import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { OtpService } from '@Application/common/interfaces/otp.service';
import { ValidateOtpCommand } from '@Application/user/commands/impl/validate-otp.command';

@CommandHandler(ValidateOtpCommand)
export class ValidateOtpHandler implements ICommandHandler<ValidateOtpCommand> {
  constructor(private readonly otpService: OtpService) {}

  async execute(command: ValidateOtpCommand) {
    const { mobilePhone, otp } = command.validateOtpCommandParameter;

    await this.otpService.validateOtp(mobilePhone, otp);
  }
}
