import { ClickAction } from '@Application/common/enums/click-action.enum';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as moment from 'moment';

@Injectable()
export class ProjectRetentionEndCron {
  private readonly logger = new Logger(ProjectRetentionEndCron.name);

  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_6AM, { timeZone: 'Asia/Jakarta' })
  async runCron() {
    this.logger.log('Run ProjectRetentionEndCron');

    try {
      const retentionProjects =
        await this.prismaRepository.projectEntity.findMany({
          where: {
            projectStatusId: ProjectStatus.Retensi,
          },
          include: {
            userOwner: true,
          },
        });
      const retentionEndProjects = retentionProjects.filter(
        (data) =>
          moment
            .utc(data.retentionStartDate)
            .add(7, 'hours')
            .startOf('day')
            .add(data.retentionDurationInMonths, 'months')
            .format('DD MM YYYY') ===
          moment.utc().add(7, 'hours').startOf('day').format('DD MM YYYY'),
      );
      for (const retentionEndProject of retentionEndProjects) {
        await this.pushNotificationService.sendNotification(
          retentionEndProject.ownerId,
          'Masa Retensi Selesai',
          `Waktu masa pemeliharaan telah berakhir. Menunggu konfirmasi dari ${retentionEndProject.userOwner.name}.`,
          {
            clickAction: ClickAction.HOME,
          },
        );

        await this.prismaRepository.notificationEntity.create({
          data: {
            title: 'Masa Retensi Selesai',
            description: `Waktu masa pemeliharaan telah berakhir. Menunggu konfirmasi dari ${retentionEndProject.userOwner.name}.`,
            forUserId: retentionEndProject.ownerId,
            projectId: retentionEndProject.id,
          },
        });

        await this.pushNotificationService.sendNotification(
          retentionEndProject.proId,
          'Masa Retensi Selesai',
          `Waktu masa pemeliharaan telah berakhir. Mohon memberikan konfirmasi.`,
          {
            clickAction: ClickAction.HOME,
          },
        );

        await this.prismaRepository.notificationEntity.create({
          data: {
            title: 'Masa Retensi Selesai',
            description: `Waktu masa pemeliharaan telah berakhir. Mohon memberikan konfirmasi.`,
            forUserId: retentionEndProject.proId,
            projectId: retentionEndProject.id,
          },
        });

        const bodyMessage = `Waktu masa pemeliharaan telah berakhir`;
        const title = 'Masa Retensi Selesai';
        await this.prismaRepository.projectHistoryEntity.create({
          data: {
            title,
            description: bodyMessage,
            projectId: retentionEndProject.id,
          },
        });
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
}
