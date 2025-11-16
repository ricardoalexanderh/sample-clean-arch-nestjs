import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumericString } from '@Application/common/decorators/is-numeric-string.decorator';

export class SimulateVAPaymentDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  invoiceNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  vaNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumericString()
  paymentAmount: string;
}
