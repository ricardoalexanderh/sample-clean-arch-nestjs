import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { IsJobValid } from '@Application/project/dtos/validators/is-job-valid.validator';
import { IsProjectValid } from '@Application/project/dtos/validators/is-project-valid.validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { i18nValidationMessage } from 'nestjs-i18n';

export class SendChatNotificationDto extends AbstractDto {
  @ApiProperty()
  @Type(() => Number)
  @IsNotEmpty()
  @IsNumeric()
  userId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsProjectValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  projectId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsJobValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  jobId: number;

  @ApiProperty()
  @IsNotEmpty()
  body: string;
}
