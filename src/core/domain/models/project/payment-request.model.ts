import { AbstractModel } from '@Domain/common/abstract.model';
import { PaymentRequestEntity, ProjectEntity } from '@prisma/client';
import { ProjectDepositWithdrawRequestedEvent } from '@Domain/events/project/project-deposit-withdraw-requested.event';

export type PaymentRequestAggregateRoot = PaymentRequestEntity & {
  project?: ProjectEntity;
};

export class PaymentRequest extends AbstractModel {
  constructor(readonly paymentRequestEntity: PaymentRequestAggregateRoot) {
    super();
  }

  onDepositWithdrawRequested() {
    this.apply(
      new ProjectDepositWithdrawRequestedEvent(this.paymentRequestEntity),
    );
  }
}
