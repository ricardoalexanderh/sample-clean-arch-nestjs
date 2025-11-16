import { BaseCommand } from '@Application/common/base.command';

export type TestFindOrCreateOwnerCommandParameter = {
  ownerEmail: string;
  ownerMobilePhone: string;
  ownerName: string;
};

export class TestFindOrCreateOwnerCommand extends BaseCommand {
  constructor(
    readonly testFindOrCreateOwnerCommandParameter: TestFindOrCreateOwnerCommandParameter,
  ) {
    super();
  }
}
