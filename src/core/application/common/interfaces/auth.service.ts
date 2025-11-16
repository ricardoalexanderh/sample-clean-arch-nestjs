import { LoginApiResponseDto } from '@Application/user/dtos/outputs/login-api-response.dto';
import { RegisterApiResponseDto } from '@Application/user/dtos/outputs/register-api-response.dto';

export abstract class AuthService {
  abstract login(
    mobilePhone: string,
    password: string,
  ): Promise<LoginApiResponseDto>;

  abstract registerHomeOwner(
    name: string,
    mobilePhone: string,
    email: string,
    password: string,
  ): Promise<RegisterApiResponseDto>;

  abstract changePassword(
    oldPassword: string,
    newPassword: string,
  ): Promise<void>;
}
