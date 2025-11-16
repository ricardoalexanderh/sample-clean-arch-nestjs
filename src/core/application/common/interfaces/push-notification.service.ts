import { ClickAction } from '@Application/common/enums/click-action.enum';

export abstract class PushNotificationService {
  abstract sendNotification(
    userId: number,
    body: string,
    title?: string,
    payload?: { clickAction: ClickAction; [key: string]: any },
  ): Promise<void>;
}
