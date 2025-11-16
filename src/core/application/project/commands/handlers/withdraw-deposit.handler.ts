import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { WithdrawDepositCommand } from '@Application/project/commands/impl/withdraw-deposit.command';
import { Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { PaymentRequestStatus } from '@Domain/common/enums/payment-request-status.enum';
import { AuthService } from '@Application/common/interfaces/auth.service';
import { PaymentRequest } from '@Domain/models/project/payment-request.model';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { InvalidWithdrawAmountException } from '@Application/common/exceptions/invalid-withdraw-amount.exception';

@CommandHandler(WithdrawDepositCommand)
export class WithdrawDepositHandler
  implements ICommandHandler<WithdrawDepositCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  async execute(command: WithdrawDepositCommand) {
    const {
      userId,
      projectId,
      bankAccountId,
      requestedAmountAfterPPN,
      password,
    } = command.withdrawDepositCommandParameter;

    const userEntity = await this.prismaRepository.userEntity.findFirstOrThrow({
      where: {
        id: userId,
        isActive: true,
      },
    });

    await this.authService.login(userEntity.mobilePhone, password);
    
    const projectEntity = await this.prismaRepository.projectEntity.findUnique({
      where: {
        id: projectId,
      },
    });

    // Calculate maxAmountAfterPPN to validate requested amount
    const paymentRequestAggregate =
      await this.prismaRepository.paymentRequestEntity.aggregate({
        where: {
          projectId,
        },
        _sum: {
          requestAmount: true,
          retentionAmount: true,
        },
      });

    let depositBalanceAfterPPN = projectEntity.proDepositAmount.toNumber();
    const totalRequestAmount = paymentRequestAggregate._sum.requestAmount
      ? paymentRequestAggregate._sum.requestAmount.toNumber()
      : 0;
    const totalProgressAmount = projectEntity.progressAmount
      ? projectEntity.progressAmount.toNumber()
      : 0;
    let completedAmountAfterPPN = totalProgressAmount - totalRequestAmount;

    // Handle retention for completed projects
    if (
      +projectEntity.retentionPercentage > 0 &&
      projectEntity.projectStatusId == ProjectStatus.ProyekSelesai
    ) {
      const totalRetentionAmount = paymentRequestAggregate._sum.retentionAmount
        ? paymentRequestAggregate._sum.retentionAmount.toNumber()
        : 0;
      completedAmountAfterPPN += totalRetentionAmount;
      depositBalanceAfterPPN += totalRetentionAmount;
    }

    const maxAmountAfterPPN =
      completedAmountAfterPPN > depositBalanceAfterPPN
        ? depositBalanceAfterPPN
        : completedAmountAfterPPN;

    // Validate requested amount does not exceed maxAmountAfterPPN
    if (requestedAmountAfterPPN > maxAmountAfterPPN) {
      throw new InvalidWithdrawAmountException();
    }    
    const newProDepositAmount = +projectEntity.proDepositAmount.sub(
      requestedAmountAfterPPN,
    );
    const ppnAmount = 0; /*+(
      (requestedAmountAfterPPN * projectEntity.ppnPercentage.toNumber()) /
      (100 + projectEntity.ppnPercentage.toNumber())
    ).toFixed(2);*/
    let retentionAmount = +projectEntity.retentionPercentage
      .mul(requestedAmountAfterPPN)
      .div(100)
      .toFixed(2);
    //Withdraw deposit after retention ends
    if (+projectEntity.retentionPercentage > 0 && projectEntity.projectStatusId == ProjectStatus.ProyekSelesai) {
      retentionAmount = 0;
    }
    const amountAfterRetention = requestedAmountAfterPPN - retentionAmount;
    //Special case for withdrawal, round the ppn to 0 digit decimal
    const amountAfterRetentionBeforePPN =
      amountAfterRetention /
      (1 + +projectEntity.ppnPercentage.div(100).toFixed(0));
    const pphAmount = +projectEntity.pphPercentage
      .mul(amountAfterRetentionBeforePPN)
      .div(100)
      .toFixed(2);
    const feeAmount = +projectEntity.feePercentage
      .mul(amountAfterRetentionBeforePPN)
      .div(100)
      .toFixed(2);
    const finalAmount =
      requestedAmountAfterPPN - retentionAmount - pphAmount - feeAmount;

    const paymentRequestCreateInput: Prisma.PaymentRequestEntityCreateInput = {
      requestAmount: requestedAmountAfterPPN,
      feeAmount,
      finalAmount,
      pphAmount,
      ppnAmount,
      retentionAmount,
      paymentRequestStatus: {
        connect: {
          id: PaymentRequestStatus.MenungguPembayaran,
        },
      },
      project: {
        connect: {
          id: projectId,
        },
      },
      bankAccount: {
        connect: {
          bankAccountId,
        },
      },
    };

    const paymentRequestEntity =
      await this.prismaRepository.paymentRequestEntity.create({
        data: paymentRequestCreateInput,
        include: {
          project: true,
        },
      });

    await this.prismaRepository.projectEntity.update({
      data: {
        proDepositAmount: newProDepositAmount,
      },
      where: {
        id: projectId,
      },
    });

    const PaymentRequestModel =
      this.publisher.mergeClassContext(PaymentRequest);
    const paymentRequestModel = new PaymentRequestModel(paymentRequestEntity);
    paymentRequestModel.onDepositWithdrawRequested();
    paymentRequestModel.commit();
  }
}
