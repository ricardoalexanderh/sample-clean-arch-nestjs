import { BaseApplicationEvent } from '@Application/common/base-application.event';

export class InvalidLoggedInEvent extends BaseApplicationEvent {
  constructor(readonly mobilePhone: string) {
    super();
  }
}
