import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Injectable } from '@nestjs/common/decorators';
import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsBankAccountValidConstraint
  implements ValidatorConstraintInterface
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(bankAccountId: number, args: ValidationArguments) {
    return (
      bankAccountId &&
      this.prismaRepository.bankAccountEntity
        .findFirst({
          where: {
            bankAccountId,
            isActive: true,
          },
        })
        .then((bankAccount) => {
          if (bankAccount) return true;
          return false;
        })
    );
  }
}

export function IsBankAccountValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsBankAccountValidConstraint,
    });
  };
}
