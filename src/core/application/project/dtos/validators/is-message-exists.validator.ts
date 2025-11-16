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
export class IsMessageAlreadyExistConstraint
  implements ValidatorConstraintInterface
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(messageId: string, args: ValidationArguments) {
    return (
      messageId &&
      this.prismaRepository.jobCompletionEntity
        .findFirst({
          where: {
            messageId,
          },
        })
        .then((messageEntity) => {
          if (messageEntity) return false;
          return true;
        })
    );
  }
}

export function IsMessageAlreadyExists(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsMessageAlreadyExistConstraint,
    });
  };
}
