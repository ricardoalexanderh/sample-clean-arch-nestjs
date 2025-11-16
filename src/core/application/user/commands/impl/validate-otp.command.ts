import { BaseCommand } from '@Application/common/base.command';
import { ValidateOtpDto } from '@Application/user/dtos/inputs/validate-otp.dto';

type ValidateOtpCommandParameter = ValidateOtpDto;

export class ValidateOtpCommand extends BaseCommand {
  constructor(
    readonly validateOtpCommandParameter: ValidateOtpCommandParameter,
  ) {
    super();
  }
}
