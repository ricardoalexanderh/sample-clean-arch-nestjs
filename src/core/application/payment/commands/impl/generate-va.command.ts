import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { GenerateVADto } from '@Application/payment/dtos/inputs/generate-va.dto';

type GenerateVACommandParameter = UserId & GenerateVADto;

export class GenerateVACommand extends BaseCommand {
  constructor(readonly generateVACommandParameter: GenerateVACommandParameter) {
    super();
  }
}
