import { AbstractDto } from '@Application/common/abstract.dto';
import { IsArrayNotEmpty } from '@Application/common/decorators/is-array-not-empty.decorator';
import { IsEmail, NormalizeEmail } from '@Application/common/decorators/is-email.decorator';
import { IsMobilePhone, NormalizePhoneNumber } from '@Application/common/decorators/is-mobile-phone.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsVaBankValid } from '@Application/master/dtos/validators/is-va-bank-valid.validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsProjectPurposeValid } from '@Application/master/dtos/validators/is-project-purpose-valid.validator';
import { IsProjectTypeValid } from '@Application/master/dtos/validators/is-project-type-valid.validator';
import { IsNumericString } from '@Application/common/decorators/is-numeric-string.decorator';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Default } from '@Application/common/decorators/default.decorator';

class Job {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  jobNumber: number;

  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  //@IsNotEmpty()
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
  //@IsArrayNotEmpty()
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

export class SubmitQuotationDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  projectName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsProjectPurposeValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  projectPurposeId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsProjectTypeValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  projectTypeId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  buildingArea: number;

  @ApiProperty()
  @IsNotEmpty()
  locationAddress: string;

  @ApiProperty()
  //@IsNotEmpty()
  @IsNumeric()
  @Default(0)
  locationLat: number;

  @ApiProperty()
  //@IsNotEmpty()
  @IsNumeric()
  @Default(0)
  locationLong: number;

  @ApiProperty()
  @IsNotEmpty()
  ownerName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @NormalizeEmail()
  ownerEmail: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsMobilePhone()
  @NormalizePhoneNumber()
  ownerMobilePhone: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  pphPercentage: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  ppnPercentage: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  retentionPercentage: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  retentionDurationInMonths: number;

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
  @IsArrayNotEmpty()
  documents: Document[];
}
