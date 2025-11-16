import { BaseCommand } from '@Application/common/base.command';
import { ProjectMemberId } from '@Application/common/dtos/project-member-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { UpdateMemberAccessDto } from '@Application/project/dtos/inputs/update-member-access.dto';

type UpdateMemberAccessCommandParameter = UserId &
  ProjectMemberId &
  UpdateMemberAccessDto;

export class UpdateMemberAccessCommand extends BaseCommand {
  constructor(
    readonly updateMemberAccessCommandParameter: UpdateMemberAccessCommandParameter,
  ) {
    super();
  }
}
