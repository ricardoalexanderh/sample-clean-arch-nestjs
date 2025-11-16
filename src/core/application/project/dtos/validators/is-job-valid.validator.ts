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
export class IsJobValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(jobId: number, args: ValidationArguments) {
    return (
      jobId &&
      this.prismaRepository.jobEntity
        .findUnique({
          where: {
            id: jobId,
          },
        })
        .then((job) => {
          if (job) return true;
          return false;
        })
    );
  }
}

export function IsJobValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsJobValidConstraint,
    });
  };
}
