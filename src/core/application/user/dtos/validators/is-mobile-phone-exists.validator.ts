import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsMobilePhoneAlreadyExistConstraint
  implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) { }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(mobilePhone: string, args: ValidationArguments) {
    const [onUpdate] = args.constraints;

    if (onUpdate) {
      const userId = args?.object['_requestContext'].user.userId;

      return (
        mobilePhone &&
        userId &&
        this.prismaRepository.userEntity
          .findFirst({
            where: {
              mobilePhone: mobilePhone,
              id: { not: userId },
              isActive: true,
            },
          })
          .then((userEntity) => {
            if (userEntity) return false;
            return true;
          })
      );
    } else {
      return (
        mobilePhone &&
        this.prismaRepository.userEntity
          .findFirst({
            where: {
              mobilePhone: mobilePhone,
              arsitagUserId: { not: null },
              isActive: true,
            },
          })
          .then((userEntity) => {
            if (userEntity) return false;
            return true;
          })
      );
    }
  }
}

export function IsMobilePhoneAlreadyExists(
  validationOptions?: ValidationOptions,
  onUpdate = false,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [onUpdate],
      validator: IsMobilePhoneAlreadyExistConstraint,
    });
  };
}
