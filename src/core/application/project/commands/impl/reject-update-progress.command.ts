import { BaseCommand } from '@Application/common/base.command';
import { ProjectJobMessageId } from '@Application/common/dtos/project-job-message-id.dto';
import { User } from '@Application/common/dtos/user.dto';

type RejectUpdateProgressCommandParameter = ProjectJobMessageId & User;

export class RejectUpdateProgressCommand extends BaseCommand {
  constructor(
    readonly rejectUpdateProgressCommandParameter: RejectUpdateProgressCommandParameter,
  ) {
    super();
  }
}
