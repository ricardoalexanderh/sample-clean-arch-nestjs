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
export class IsAdditionalDocumentValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(documentId: number, args: ValidationArguments) {
    return (
      documentId &&
      this.prismaRepository.additionalProjectFileEntity
        .findUnique({
          where: {
            id: documentId,
          },
        })
        .then((document) => {
          if (document) return true;
          return false;
        })
    );
  }
}

export function IsAdditionalDocumentValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsAdditionalDocumentValidConstraint,
    });
  };
}
