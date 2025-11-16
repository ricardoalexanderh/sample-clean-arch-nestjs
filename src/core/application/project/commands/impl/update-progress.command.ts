import { BaseCommand } from '@Application/common/base.command';
import { ProjectJobId } from '@Application/common/dtos/project-job-id.dto';
import { User } from '@Application/common/dtos/user.dto';
import { UpdateProgressDto } from '@Application/project/dtos/inputs/update-progress.dto';

type UpdateProgressCommandParameter = ProjectJobId & UpdateProgressDto & User;

export class UpdateProgressCommand extends BaseCommand {
  constructor(
    readonly updateProgressCommandParameter: UpdateProgressCommandParameter,
  ) {
    super();
  }
}
