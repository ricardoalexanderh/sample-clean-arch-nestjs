import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateNotificationDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  lastNotificationDateTime: Date;
}
