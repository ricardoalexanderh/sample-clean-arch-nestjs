import { BaseCommand } from '@Application/common/base.command';
import { SendChatNotificationDto } from '@Application/user/dtos/inputs/send-chat-notification.dto';

type SendChatNotificationCommandParameter = SendChatNotificationDto;

export class SendChatNotificationCommand extends BaseCommand {
  constructor(
    readonly sendChatNotificationCommandParameter: SendChatNotificationCommandParameter,
  ) {
    super();
  }
}
