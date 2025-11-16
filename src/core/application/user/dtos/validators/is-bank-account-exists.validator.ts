import { ExtendedValidationArguments } from '@Application/common/utils/extended-validation-arguments';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsBankAccountAlreadyExistConstraint
  implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) { }

  validate(accountNumber: string, args: ExtendedValidationArguments) {
    const [onUpdate, bankIdPropertyName] = args.constraints;
    const bankId: number = (args.object as any)[bankIdPropertyName];
    const userId = args?.object['_requestContext'].user.userId;

    if (onUpdate) {
      const bankAccountId = Number.parseInt(
        args?.object['_requestContext'].params.bankAccountId,
      );
      return (
        accountNumber &&
        userId &&
        bankId &&
        this.prismaRepository.bankAccountEntity
          .findFirst({
            where: {
              accountNumber: accountNumber,
              bankId: bankId,
              isActive: true,
              userId,
              bankAccountId: { not: bankAccountId }
            },
          })
          .then((bankAccountEntity) => {
            if (bankAccountEntity) return false;
            return true;
          })
      );
    } else {
      return (
        accountNumber &&
        userId &&
        bankId &&
        this.prismaRepository.bankAccountEntity
          .findFirst({
            where: {
              accountNumber: accountNumber,
              bankId: bankId,
              isActive: true,
              userId,
            },
          })
          .then((bankAccountEntity) => {
            if (bankAccountEntity) return false;
            return true;
          })
      );
    }
  }
}

export function IsBankAccountAlreadyExists(
  validationOptions?: ValidationOptions,
  onUpdate = false,
  bankIdPropertyName = 'bankId',
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [onUpdate, bankIdPropertyName],
      validator: IsBankAccountAlreadyExistConstraint,
    });
  };
}
