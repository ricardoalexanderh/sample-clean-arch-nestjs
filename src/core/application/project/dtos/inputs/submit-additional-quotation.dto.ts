import { AbstractDto } from '@Application/common/abstract.dto';
import { IsArrayNotEmpty } from '@Application/common/decorators/is-array-not-empty.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsVaBankValid } from '@Application/master/dtos/validators/is-va-bank-valid.validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumericString } from '@Application/common/decorators/is-numeric-string.decorator';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class Job {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  jobNumber: number;

  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  amount: number;
}

class VirtualAccount {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  @IsVaBankValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  bankId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumericString()
  vaNumber: string;
}

class PaymentTerm {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  termNumber: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  amount: number;

  @Type(() => VirtualAccount)
  @ValidateNested()
  @ApiProperty({ isArray: true, type: VirtualAccount })
  virtualAccounts: VirtualAccount[];
}

class Document {
  @ApiProperty()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty()
  //@IsNotEmpty()
  base64File: string;
}

export class SubmitAdditionalQuotationDto extends AbstractDto {
  @ValidateNested()
  @Type(() => Job)
  @ApiProperty({ isArray: true, type: Job })
  @IsArrayNotEmpty()
  jobs: Job[];

  @ValidateNested()
  @Type(() => PaymentTerm)
  @ApiProperty({ isArray: true, type: PaymentTerm })
  @IsArrayNotEmpty()
  paymentTerms: PaymentTerm[];

  @ValidateNested()
  @Type(() => Document)
  @ApiProperty({ isArray: true, type: Document })
  documents: Document[];

  @ApiProperty()
  //@IsNotEmpty()
  notes: string;
}
