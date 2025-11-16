import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsMessageAlreadyExists } from '@Application/project/dtos/validators/is-message-exists.validator';
import { IsPercentage } from '@Application/common/decorators/is-percentage.decorator';

export class UpdateProgressDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsMessageAlreadyExists({
    message: i18nValidationMessage('application.validation.message_exists'),
  })
  messageId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  @IsPercentage()
  progressPercentage: number;
}
