import { BaseCommand } from '@Application/common/base.command';
import { SimulateVAPaymentDto } from '@Application/payment/dtos/inputs/simulate-va-payment.dto';

type SimulateVAPaymentCommandParameter = SimulateVAPaymentDto;

export class SimulateVAPaymentCommand extends BaseCommand {
  constructor(
    readonly simulateVAPaymentCommandParameter: SimulateVAPaymentCommandParameter,
  ) {
    super();
  }
}
