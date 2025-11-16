import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { RatingInvoiceCommand } from '@Application/project/commands/impl/rating-invoice.command';

@CommandHandler(RatingInvoiceCommand)
export class RatingInvoiceHandler
  implements ICommandHandler<RatingInvoiceCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: RatingInvoiceCommand) {
    const { invoiceId, rating } = command.ratingInvoiceCommandParameter;

    await this.prismaRepository.invoiceEntity.update({
      data: {
        rating: rating,
        ratingDate: new Date(),
        updatedAt: new Date(),
      },
      where: {
        id: invoiceId,
      },
    });

    //TODO: Publish Event
    /*const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onRejected();
        projectModel.commit();*/
  }
}
