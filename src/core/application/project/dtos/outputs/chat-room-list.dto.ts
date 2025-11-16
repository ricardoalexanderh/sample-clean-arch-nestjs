import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Type } from 'class-transformer';

export class ChatRoomListDto extends AbstractDto {
  @Type(() => String)
  @Expose()
  chatRoomId: string;
}
