import { BaseQuery } from '@Application/common/base.query';

type GetAllBanksQueryParameter = {
  skip?: number;
  take?: number;
};

export class GetAllBanksQuery extends BaseQuery {
  constructor(readonly getAllBanksQueryParameter: GetAllBanksQueryParameter) {
    super();
  }
}
