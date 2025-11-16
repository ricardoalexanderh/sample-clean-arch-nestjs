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
export class IsPaymentStageValidConstraint
  implements ValidatorConstraintInterface
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(stageId: number, args: ValidationArguments) {
    return (
      stageId &&
      this.prismaRepository.paymentStageEntity
        .findFirst({
          where: {
            id: stageId,
            isActive: true,
          },
        })
        .then((stage) => {
          if (stage) return true;
          return false;
        })
    );
  }
}

export function IsPaymentStageValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPaymentStageValidConstraint,
    });
  };
}
