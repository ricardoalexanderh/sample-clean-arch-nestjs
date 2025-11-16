import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class RatingInvoiceDto extends AbstractDto {
  //TODO: Add range validator 1 - 5
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  rating: number;
}
