import { BaseCommand } from '@Application/common/base.command';
import { BankTransferPaymentCallbackDto } from '@Application/payment/dtos/inputs/bank-transfer-payment-callback.dto';

type BankTransferPaymentCallbackCommandParameter = BankTransferPaymentCallbackDto;

export class BankTransferPaymentCallbackCommand extends BaseCommand {
  constructor(
    readonly bankTransferPaymentCallbackCommandParameter: BankTransferPaymentCallbackCommandParameter,
  ) {
    super();
  }
}