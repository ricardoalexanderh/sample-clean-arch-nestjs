import { ValidationArguments } from 'class-validator';
import { User } from '@Application/common/dtos/user.dto';

export interface ExtendedValidationArguments extends ValidationArguments {
  object: {
    ['_requestContext']: {
      user: User;
      params: any;
    };
  };
}
