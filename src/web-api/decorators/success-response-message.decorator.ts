import { SetMetadata } from '@nestjs/common';
import { SuccessResponseType } from '@WebApi/common/enums/success-response-type.enum';

export const SuccessResponseTypeKey = 'SuccessResponseCodeKey';
export const SuccessResponseMessage = (
  successResponseType: SuccessResponseType,
) => SetMetadata(SuccessResponseTypeKey, successResponseType);
