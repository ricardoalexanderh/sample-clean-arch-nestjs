import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsMessageValid } from '@Application/project/dtos/validators/is-message-valid.validator';
import { ProjectJobId } from '@Application/common/dtos/project-job-id.dto';

export class ProjectJobMessageId extends ProjectJobId {
  @IsNotEmpty()
  @IsMessageValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  messageId: string;
}
