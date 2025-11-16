import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { UpdateNotificationDto } from '@Application/user/dtos/inputs/update-notification.dto';

type UpdateNotificationCommandParameter = UserId & UpdateNotificationDto;

export class UpdateNotificationCommand extends BaseCommand {
  constructor(
    readonly updateNotificationCommandParameter: UpdateNotificationCommandParameter,
  ) {
    super();
  }
}
