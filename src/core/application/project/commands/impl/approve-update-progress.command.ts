import { BaseCommand } from '@Application/common/base.command';
import { ProjectJobMessageId } from '@Application/common/dtos/project-job-message-id.dto';
import { User } from '@Application/common/dtos/user.dto';

type ApproveUpdateProgressCommandParameter = ProjectJobMessageId & User;

export class ApproveUpdateProgressCommand extends BaseCommand {
  constructor(
    readonly approveUpdateProgressCommandParameter: ApproveUpdateProgressCommandParameter,
  ) {
    super();
  }
}
