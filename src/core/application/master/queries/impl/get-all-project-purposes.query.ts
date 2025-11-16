import { BaseQuery } from '@Application/common/base.query';

type GetAllProjectPurposesQueryParameter = {
  skip?: number;
  take?: number;
};

export class GetAllProjectPurposesQuery extends BaseQuery {
  constructor(
    readonly getAllProjectPurposesQueryParameter: GetAllProjectPurposesQueryParameter,
  ) {
    super();
  }
}
