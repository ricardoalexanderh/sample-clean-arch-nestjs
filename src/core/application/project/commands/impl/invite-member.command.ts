import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { InviteMemberDto } from '@Application/project/dtos/inputs/invite-member.dto';

type InviteMemberCommandParameter = ProjectId & InviteMemberDto & UserId;

export class InviteMemberCommand extends BaseCommand {
  constructor(
    readonly inviteMemberCommandParameter: InviteMemberCommandParameter,
  ) {
    super();
  }
}
