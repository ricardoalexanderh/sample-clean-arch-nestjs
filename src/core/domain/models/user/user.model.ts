import { AbstractModel } from '@Domain/common/abstract.model';
import { BankAccountEntity, BankEntity, UserEntity } from '@prisma/client';
import { UserCreatedEvent } from '@Domain/events/user/user-created.event';
import { UserLoggedInEvent } from '@Domain/events/user/user-logged-in.event';
import { HOUserRegisteredEvent } from '@Domain/events/user/ho-user-registered.event';
import { BankAccountCreatedEvent } from '@Domain/events/user/bank-account-created.event';
import { BankAccountUpdatedEvent } from '@Domain/events/user/bank-account-updated.event';
import { BankAccountDeletedEvent } from '@Domain/events/user/bank-account-deleted.event';

export type UserAggregateRoot = UserEntity & {
  bankAccount?: BankAccountAggregateRoot[];
};

export type BankAccountAggregateRoot = BankAccountEntity & {
  bank?: BankEntity;
};

export class User extends AbstractModel {
  constructor(readonly userEntity: UserAggregateRoot) {
    super();
  }

  onCreated() {
    this.apply(new UserCreatedEvent(this.userEntity));
  }

  onLoggedIn() {
    this.apply(new UserLoggedInEvent(this.userEntity));
  }

  onHORegistered() {
    this.apply(new HOUserRegisteredEvent(this.userEntity));
  }

  onBankAccountCreated(bankAccountEntity: BankAccountAggregateRoot) {
    this.apply(new BankAccountCreatedEvent(bankAccountEntity));
  }

  onBankAccountUpdated(bankAccountEntity: BankAccountAggregateRoot) {
    this.apply(new BankAccountUpdatedEvent(bankAccountEntity));
  }

  onBankAccountDeleted(bankAccountEntity: BankAccountAggregateRoot) {
    this.apply(new BankAccountDeletedEvent(bankAccountEntity));
  }
}
