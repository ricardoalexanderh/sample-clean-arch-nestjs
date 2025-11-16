import { BaseCommand } from '@Application/common/base.command';
import { ProjectMemberId } from '@Application/common/dtos/project-member-id.dto';

type RemoveMemberCommandParameter = ProjectMemberId;

export class RemoveMemberCommand extends BaseCommand {
  constructor(
    readonly removeMemberCommandParameter: RemoveMemberCommandParameter,
  ) {
    super();
  }
}
