import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';

export class BankTransferPaymentCallbackDto extends AbstractDto {
  callback_token: string;
  webhook_id: string;

  @ApiProperty()
  @IsNotEmpty()
  invoiceNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  paymentId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  amount: number;

  @ApiProperty()
  @IsNotEmpty()
  bankCode: string;

  @ApiProperty()
  @IsNotEmpty()
  transactionTimestamp: Date;
}