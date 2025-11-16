import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';
import { InvalidLoginException } from '@Application/common/exceptions/invalid-login.exception';
import { InvalidRegistrationException } from '@Application/common/exceptions/invalid-registration.exception';
import { AuthService } from '@Application/common/interfaces/auth.service';
import { LocalizationService } from '@Application/common/interfaces/localization.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { LoginApiResponseDto } from '@Application/user/dtos/outputs/login-api-response.dto';
import { RegisterApiResponseDto } from '@Application/user/dtos/outputs/register-api-response.dto';
import { InvalidLoggedInEvent } from '@Application/user/events/impl/invalid-logged-in.event';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventBus } from '@nestjs/cqrs';
import { catchError, map, lastValueFrom } from 'rxjs';

@Injectable()
export class ArsitagAuthService implements AuthService {
  @Inject(LocalizationService)
  private readonly localizationService: LocalizationService;

  constructor(
    private readonly eventBus: EventBus,
    private readonly mapperService: MapperService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async registerHomeOwner(
    name: string,
    mobilePhone: string,
    email: string,
    password: string,
  ): Promise<RegisterApiResponseDto> {
    const headersRequest = {
      'Content-Type': 'application/json',
      Referer: 'https://www.arsitag.com',
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('arsitagApi.registerApiUrl'),
        {
          name,
          phone_mobile: mobilePhone,
          email: email.trim().toLowerCase(),
          password,
          profile_type: ProfileType.HomeOwner,
        },
        { headers: headersRequest },
      )
      .pipe(
        map((res) => {
          return { data: res.data, status: res.status };
        }),
      )
      .pipe(
        catchError(() => {
          throw new InvalidRegistrationException();
        }),
      );

    const response = await lastValueFrom(result);
    if (
      response &&
      response.status === 200 &&
      response.data &&
      response.data.status_code === 1 &&
      response.data.data
    ) {
      const registerApiResponseDto = this.mapperService.map<
        RegisterApiResponseDto,
        any
      >(RegisterApiResponseDto, response.data.data);
      //Set the mobile phone because arsitag api will not return the mobile phone
      registerApiResponseDto.mobilePhone = mobilePhone;
      return registerApiResponseDto;
    } else {
      throw new InvalidRegistrationException();
    }
  }

  async login(
    mobilePhone: string,
    password: string,
  ): Promise<LoginApiResponseDto> {
    //TODO: Disable
    /*const responseData: LoginApiResponseDto = {
      mobilePhone: '08118897202', 
      arsitagProfileId: 33939,
      arsitagUserId: 33333,
      email: 'daniel.akwila@gmail.com',
      name: 'Dans Corporation',
      profileType: 2,
    };
    return responseData;*/

    const headersRequest = {
      'Content-Type': 'application/json',
      Referer: 'https://www.arsitag.com',
    };    
    const result = this.httpService
      .post(
        this.configService.get<string>('arsitagApi.loginApiUrl'),
        {
          uid: mobilePhone,
          password,
        },
        { headers: headersRequest },
      )
      .pipe(
        map((res) => {                    
          return { data: res.data, status: res.status };
        }),
      )
      .pipe(
        catchError((err) => {          
          this.eventBus.publish(new InvalidLoggedInEvent(mobilePhone));
          throw new InvalidLoginException();
        }),
      );

    const response = await lastValueFrom(result);    
    if (
      response &&
      response.status === 200 &&
      response.data &&
      response.data.status_code === 1 &&
      response.data.data
    ) {
      const loginApiResponseDto = this.mapperService.map<
        LoginApiResponseDto,
        any
      >(LoginApiResponseDto, response.data.data);
      //Set the mobile phone because arsitag api will not return the mobile phone
      loginApiResponseDto.mobilePhone = mobilePhone;
      return loginApiResponseDto;
    } else {
      this.eventBus.publish(new InvalidLoggedInEvent(mobilePhone));
      throw new InvalidLoginException();
    }
  }

  async changePassword(
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    const headersRequest = {
      'Content-Type': 'application/json',
      Referer: 'https://www.arsitag.com',
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('arsitagApi.changePasswordApiUrl'),
        {
          current_pwd: oldPassword,
          new_pwd: newPassword,
          confirm_new_pwd: newPassword,
        },
        { headers: headersRequest },
      )
      .pipe(
        map((res) => {
          return { data: res.data, status: res.status };
        }),
      )
      .pipe(
        catchError(() => {
          throw new InternalServerException({});
        }),
      );

    const response = await lastValueFrom(result);
    if (
      response &&
      response.status === 200 &&
      response.data &&
      response.data.status_code === 1 &&
      response.data.data
    ) {
      return;
    } else {
      throw new InternalServerException({});
    }
  }
}
