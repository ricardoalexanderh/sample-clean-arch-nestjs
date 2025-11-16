import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';

export class VAPaymentCallbackDto extends AbstractDto {
  callback_token: string;
  webhook_id: string;

  @ApiProperty()
  @IsNotEmpty()
  payment_id: string;

  @ApiProperty()
  @IsNotEmpty()
  account_number: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  amount: number;

  @ApiProperty()
  @IsNotEmpty()
  bank_code: string;

  @ApiProperty()
  @IsNotEmpty()
  merchant_code: string;

  @ApiProperty()
  @IsNotEmpty()
  transaction_timestamp: Date;
}
