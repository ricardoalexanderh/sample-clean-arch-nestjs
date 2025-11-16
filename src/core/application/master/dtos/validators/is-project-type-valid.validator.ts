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
export class IsProjectTypeValidConstraint
  implements ValidatorConstraintInterface
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(projectTypeId: number, args: ValidationArguments) {
    return (
      projectTypeId &&
      this.prismaRepository.projectTypeEntity
        .findFirst({
          where: {
            id: projectTypeId,
            isActive: true,
          },
        })
        .then((projectType) => {
          if (projectType) return true;
          return false;
        })
    );
  }
}

export function IsProjectTypeValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsProjectTypeValidConstraint,
    });
  };
}
