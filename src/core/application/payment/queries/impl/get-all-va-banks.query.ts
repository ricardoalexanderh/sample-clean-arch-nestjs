import { BaseQuery } from '@Application/common/base.query';

type GetAllVABanksQueryParameter = {
  skip?: number;
  take?: number;
};

export class GetAllVABanksQuery extends BaseQuery {
  constructor(
    readonly getAllVABanksQueryParameter: GetAllVABanksQueryParameter,
  ) {
    super();
  }
}
