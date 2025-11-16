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
export class IsMemberValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(memberId: number, args: ValidationArguments) {
    return (
      memberId &&
      this.prismaRepository.memberEntity
        .findFirst({
          where: {
            id: memberId,
            isActive: true,
          },
        })
        .then((member) => {
          if (member) return true;
          return false;
        })
    );
  }
}

export function IsMemberValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsMemberValidConstraint,
    });
  };
}
