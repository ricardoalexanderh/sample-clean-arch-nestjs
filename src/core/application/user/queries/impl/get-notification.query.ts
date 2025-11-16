import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetNotificationQueryParameter = UserId;

export class GetNotificationQuery extends BaseQuery {
  constructor(
    readonly getNotificationQueryParameter: GetNotificationQueryParameter,
  ) {
    super();
  }
}
