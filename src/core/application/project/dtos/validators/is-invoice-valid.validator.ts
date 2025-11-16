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
export class IsInvoiceValidConstraint implements ValidatorConstraintInterface {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(invoiceId: number, args: ValidationArguments) {
    return (
      invoiceId &&
      this.prismaRepository.invoiceEntity
        .findUnique({
          where: {
            id: invoiceId,
          },
        })
        .then((invoice) => {
          if (invoice) return true;
          return false;
        })
    );
  }
}

export function IsInvoiceValid(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsInvoiceValidConstraint,
    });
  };
}
