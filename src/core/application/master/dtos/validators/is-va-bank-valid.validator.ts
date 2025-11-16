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
export class IsVaBankValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(vaBankId: number, args: ValidationArguments) {
    return (
      vaBankId &&
      this.prismaRepository.vaBankEntity
        .findFirst({
          where: {
            id: vaBankId,
            isActive: true,
          },
        })
        .then((bankEntity) => {
          if (bankEntity) return true;
          return false;
        })
    );
  }
}

export function IsVaBankValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsVaBankValidConstraint,
    });
  };
}
