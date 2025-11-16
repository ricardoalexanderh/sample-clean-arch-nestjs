import { BaseQuery } from '@Application/common/base.query';

type GetAllProjectTypesQueryParameter = {
  skip?: number;
  take?: number;
};

export class GetAllProjectTypesQuery extends BaseQuery {
  constructor(
    readonly getAllProjectTypesQueryParameter: GetAllProjectTypesQueryParameter,
  ) {
    super();
  }
}
