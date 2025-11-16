import { AbstractDto } from '@Application/common/abstract.dto';
import { IsArrayNotEmpty } from '@Application/common/decorators/is-array-not-empty.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PaymentStage {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  number: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  amount: number;
}

export class SplitPaymentDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  paymentStageCount: number;

  @ValidateNested()
  @Type(() => PaymentStage)
  @ApiProperty({ isArray: true, type: PaymentStage })
  @IsArrayNotEmpty()
  paymentStages: PaymentStage[];
}
