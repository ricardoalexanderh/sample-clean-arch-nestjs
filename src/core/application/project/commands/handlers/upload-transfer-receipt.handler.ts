import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UploadTransferReceiptCommand } from '@Application/project/commands/impl/upload-transfer-receipt.command';
import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod } from '@Domain/common/enums/payment-method.enum';

@CommandHandler(UploadTransferReceiptCommand)
export class UploadTransferReceiptHandler
  implements ICommandHandler<UploadTransferReceiptCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly fileStorageService: FileStorageService,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: UploadTransferReceiptCommand) {
    const { projectId, invoiceId, stageId, bankId, fileName, base64File } =
      command.uploadTransferReceiptCommandParameter;

    const fileUri = await this.fileStorageService.saveFile(
      stageId,
      fileName,
      base64File,
    );

    const bankEntity = await this.prismaRepository.bankEntity.findUniqueOrThrow(
      {
        where: {
          id: bankId,
        },
      },
    );

    await this.prismaRepository.paymentStageEntity.updateMany({
      data: {
        paymentFromBankName: bankEntity.name,
        paymentMethodId: PaymentMethod.Transfer,
        receiptUri: fileUri,
        updatedAt: new Date(),
      },
      where: {
        id: stageId,
      },
    });

    //TODO: Publish Event
    /*const ProjectModel = this.publisher.mergeClassContext(Project);
    const projectModel = new ProjectModel(projectEntity);
    if (params.projectId) {
      projectModel.onResubmitted();
    } else {
      projectModel.onCreated();
    }
    projectModel.commit();*/
  }
}
