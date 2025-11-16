import { ExceptionMetadata } from '@Application/common/exceptions/exception-metadata';

export interface ExceptionParameter {
  errorMessage?: string;
  metadata?: ExceptionMetadata[];
}
