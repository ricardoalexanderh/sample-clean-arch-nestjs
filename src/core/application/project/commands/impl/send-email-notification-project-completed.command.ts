import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationProjectCompletedCommandParameter = {
  ownerUserId: number;
  proUserId: number;
  projectId: number;
  projectName: string;
  uniqueProjectName: string;
};

export class SendEmailNotificationProjectCompletedCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationProjectCompletedCommandParameter: SendEmailNotificationProjectCompletedCommandParameter,
  ) {
    super();
  }
}
