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
export class IsEmailAlreadyExistConstraint
  implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) { }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(email: string, args: ValidationArguments) {
    return (
      email &&
      this.prismaRepository.userEntity
        .findFirst({
          where: {
            email: email.trim().toLowerCase(),
            arsitagUserId: { not: null },
          },
        })
        .then((userEntity) => {
          if (userEntity) return false;
          return true;
        })
    );
  }
}

export function IsEmailAlreadyExists(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsEmailAlreadyExistConstraint,
    });
  };
}
