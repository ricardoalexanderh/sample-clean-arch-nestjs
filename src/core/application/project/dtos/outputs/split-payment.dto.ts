import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Type } from 'class-transformer';
import { InvoiceDto } from '@Application/project/dtos/outputs/invoice.dto';

export class SplitPaymentDto extends AbstractDto {
  @Type(() => InvoiceDto)
  @Expose({ name: 'invoice' })
  invoices: InvoiceDto[];
}
