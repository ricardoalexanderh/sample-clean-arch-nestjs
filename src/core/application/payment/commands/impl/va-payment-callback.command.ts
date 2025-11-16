import { BaseCommand } from '@Application/common/base.command';
import { VAPaymentCallbackDto } from '@Application/payment/dtos/inputs/va-payment-callback.dto';

type VAPaymentCallbackCommandParameter = VAPaymentCallbackDto;

export class VAPaymentCallbackCommand extends BaseCommand {
  constructor(
    readonly vaPaymentCallbackCommandParameter: VAPaymentCallbackCommandParameter,
  ) {
    super();
  }
}
