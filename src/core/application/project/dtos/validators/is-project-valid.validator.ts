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
export class IsProjectValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(projectId: number, args: ValidationArguments) {
    return (
      projectId &&
      this.prismaRepository.projectEntity
        .findFirst({
          where: {
            id: projectId,
            isActive: true,
          },
        })
        .then((project) => {
          if (project) return true;
          return false;
        })
    );
  }
}

export function IsProjectValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsProjectValidConstraint,
    });
  };
}
