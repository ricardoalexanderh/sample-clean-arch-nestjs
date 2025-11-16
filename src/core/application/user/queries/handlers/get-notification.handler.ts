import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetNotificationQuery } from '@Application/user/queries/impl/get-notification.query';
import { NotificationDto } from '@Application/user/dtos/outputs/notification.dto';
import { Prisma } from '@prisma/client';

@QueryHandler(GetNotificationQuery)
export class GetNotificationHandler
  implements IQueryHandler<GetNotificationQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetNotificationQuery) {
    const { userId } = query.getNotificationQueryParameter;
    const results = this.mapperService.mapArray<NotificationDto, any>(
      NotificationDto,
      await this.prismaRepository.notificationEntity.findMany({
        where: {
          forUserId: userId,
        },
        orderBy: {
          createdAt: Prisma.SortOrder.desc,
        },
      }),
    );

    return results;
  }
}
