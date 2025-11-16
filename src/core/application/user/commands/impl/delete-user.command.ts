import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';

type DeleteUserCommandParameter = UserId;

export class DeleteUserCommand extends BaseCommand {
  constructor(readonly deleteUserCommandParameter: DeleteUserCommandParameter) {
    super();
  }
}
