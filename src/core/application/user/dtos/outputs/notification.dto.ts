import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform } from 'class-transformer';

export class NotificationDto extends AbstractDto {
  @Expose()
  title: string;

  @Expose({ name: 'description' })
  text: string;

  @Expose({ name: 'createdAt' })
  @Expose()
  dateTime: Date;

  @Expose()
  projectId: number;

  @Transform(({ obj }) => {
    return !obj.isRead;
  })
  @Expose()
  isNew: boolean;
}
