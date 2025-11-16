import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { GenerateVACommand } from '@Application/payment/commands/impl/generate-va.command';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';
import { VANumberDto } from '@Application/payment/dtos/outputs/va-number.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';

@CommandHandler(GenerateVACommand)
export class GenerateVAHandler implements ICommandHandler<GenerateVACommand> {
  constructor(
    private readonly paymentGatewayService: PaymentGatewayService,
    private readonly prismaRepository: PrismaRepository,
  ) {}

  async execute(command: GenerateVACommand) {
    const { userId, bankId, amount } = command.generateVACommandParameter;
    const vaNumberDto = new VANumberDto();
    const vaBank = await this.prismaRepository.vaBankEntity.findUnique({
      where: {
        id: bankId,
      },
    });
    const user = await this.prismaRepository.userEntity.findUnique({
      where: {
        id: userId,
      },
    });
    vaNumberDto.vaNumber = await this.paymentGatewayService.generateVA(
      user.name,
      vaBank.xenditBankCode,
      amount,
    );
    return vaNumberDto;
  }
}
