import { BaseQuery } from '@Application/common/base.query';

export class GetAppVersionQuery extends BaseQuery {
  constructor(public readonly getAppVersionQueryParameter: {}) {
    super();
  }
}