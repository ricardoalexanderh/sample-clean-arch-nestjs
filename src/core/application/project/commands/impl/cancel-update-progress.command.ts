import { BaseCommand } from '@Application/common/base.command';
import { ProjectJobMessageId } from '@Application/common/dtos/project-job-message-id.dto';

type CancelUpdateProgressCommandParameter = ProjectJobMessageId;

export class CancelUpdateProgressCommand extends BaseCommand {
  constructor(
    readonly cancelUpdateProgressCommandParameter: CancelUpdateProgressCommandParameter,
  ) {
    super();
  }
}
