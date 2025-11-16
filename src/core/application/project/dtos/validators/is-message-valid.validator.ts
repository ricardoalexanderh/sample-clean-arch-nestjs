import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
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
export class IsMessageValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(messageId: string, args: ValidationArguments) {
    return (
      messageId &&
      this.prismaRepository.jobCompletionEntity
        .findFirst({
          where: {
            messageId: messageId,
            isActive: true,
            jobCompletionStatusId: JobCompletionStatus.MenungguReview,
          },
        })
        .then((message) => {
          if (message) return true;
          return false;
        })
    );
  }
}

export function IsMessageValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsMessageValidConstraint,
    });
  };
}
