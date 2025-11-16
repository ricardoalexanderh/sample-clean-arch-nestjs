import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { Expose, Transform, Type } from 'class-transformer';

class Profile {
  name: string;
  mobilePhone: string;
  email: string;
  address: string;
  addressCity: string;
}

class BankAccount {
  @Expose()
  bankId: number;

  @Expose()
  @Transform(({ obj }) => {
    return 'bank' in obj && obj.bank ? obj.bank.name : '';
  })
  bankName: string;

  @Expose()
  accountName: string;

  @Expose()
  accountNumber: string;

  @Expose()
  branchCity: string;
}

export class UserProfileDto extends AbstractDto {
  @Expose({ name: 'id' })
  userId: number;

  @Expose()
  @Default('')
  token: string;

  @Expose()
  @Transform(({ obj }) => {
    if (obj) {
      const result: Profile = {
        address: '',
        addressCity: '',
        email: obj.email,
        name: obj.name,
        mobilePhone: obj.mobilePhone,
      };
      return result;
    } else {
      return {};
    }
  })
  profile: Profile;

  @Type(() => BankAccount)
  @Expose({ name: 'bankAccount' })
  bankAccounts?: BankAccount[];

  @Type(() => String)
  @Expose({ name: 'profileType' })
  userType: string;

  @Default(false)
  @Expose()
  isProFirstLogin: boolean;
}
