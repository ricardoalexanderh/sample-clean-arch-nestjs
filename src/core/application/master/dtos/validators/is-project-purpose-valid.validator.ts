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
export class IsProjectPurposeValidConstraint
  implements ValidatorConstraintInterface
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(projectPurposeId: number, args: ValidationArguments) {
    return (
      projectPurposeId &&
      this.prismaRepository.projectPurposeEntity
        .findFirst({
          where: {
            id: projectPurposeId,
            isActive: true,
          },
        })
        .then((projectPurpose) => {
          if (projectPurpose) return true;
          return false;
        })
    );
  }
}

export function IsProjectPurposeValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsProjectPurposeValidConstraint,
    });
  };
}
