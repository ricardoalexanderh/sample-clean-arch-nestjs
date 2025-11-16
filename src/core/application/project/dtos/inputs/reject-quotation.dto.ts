import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectQuotationDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  notes: string;
}
