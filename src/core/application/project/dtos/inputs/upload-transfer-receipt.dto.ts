import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadTransferReceiptDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty()
  @IsNotEmpty()
  base64File: string;
}
