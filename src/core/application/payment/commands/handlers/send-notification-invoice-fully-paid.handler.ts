import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationInvoiceFullyPaidCommand } from '../impl/send-notification-invoice-fully-paid.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationInvoiceFullyPaidCommand)
export class SendNotificationInvoiceFullyPaidHandler
  implements ICommandHandler<SendNotificationInvoiceFullyPaidCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationInvoiceFullyPaidCommand) {
    try {
      const { userId, projectId, projectName, termNumber } =
        command.sendNotificationInvoiceFullyPaidCommandParameter;
      //Do not send the notification for the 1st term
      if (termNumber === 1) return;
      const projectEntity =
        await this.prismaRepository.projectEntity.findUniqueOrThrow({
          where: {
            id: projectId,
          },
          include: {
            userPro: true,
            invoice: true,
          },
        });

      if (termNumber === projectEntity.invoice.length) return;

      //TODO: Use i18n
      const bodyMessage = `Berikan penilaian Anda atas kinerja ${
        projectEntity.userPro.name
      } untuk termin ${termNumber - 1} pada proyek ${projectName}`;
      const title = 'Review Performa';
      await this.pushNotificationService.sendNotification(
        userId,
        bodyMessage,
        title,
        {
          clickAction: ClickAction.HOME,
        },
      );
      await this.prismaRepository.notificationEntity.create({
        data: {
          title,
          description: bodyMessage,
          forUserId: userId,
          projectId: projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}
