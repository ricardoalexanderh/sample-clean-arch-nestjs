import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { UpdateProfileDto } from '@Application/user/dtos/inputs/update-profile.dto';

type UpdateProfileCommandParameter = UserId & UpdateProfileDto;

export class UpdateProfileCommand extends BaseCommand {
  constructor(
    readonly updateProfileCommandParameter: UpdateProfileCommandParameter,
  ) {
    super();
  }
}
