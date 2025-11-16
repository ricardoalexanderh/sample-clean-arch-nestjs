import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';
import { InvalidValidationException } from '@Application/common/exceptions/invalid-validation.exception';
import { OtpService } from '@Application/common/interfaces/otp.service';
import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { catchError, lastValueFrom, map } from 'rxjs';

@Injectable()
export class ArsitagOtpService implements OtpService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  normalizeMobilePhone(mobilePhone: string): string {
    // Remove leading +
    if (mobilePhone.startsWith('+')) {
      return `${mobilePhone.slice(1)}`;
    }
    return mobilePhone;
    /*let msisdn = mobilePhone;
    msisdn = msisdn.startsWith('+') ? msisdn.substring(1) : msisdn;
    msisdn = msisdn.startsWith('62') ? msisdn.substring(2) : msisdn;
    msisdn = msisdn.startsWith('0') ? msisdn : '0' + msisdn;

    return msisdn;*/
  }

  async sendOtp(mobilePhone: string, name: string) {
    //TODO: Disabled
    //return;
    try {
      Logger.log(`Arsitag Send OTP ${mobilePhone} ${name}`);
      mobilePhone = this.normalizeMobilePhone(mobilePhone);
      const headersRequest = {
        'Content-Type': 'application/json',
      };
      const result = this.httpService
        .post(
          this.configService.get<string>('arsitagApi.sendOtpApiUrl'),
          {
            number: mobilePhone,            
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
            //TODO: Get from i18n
            throw new InternalServerException({
              errorMessage: 'Arsitag Send OTP Error',
            });
          }),
        );

      const response = await lastValueFrom(result);
      if (
        !response ||
        response.status !== 200 ||
        !response.data
      ) {        
        //TODO: Get from i18n
        throw new InternalServerException({
          errorMessage: 'Arsitag Send OTP Error',
        });
      }
    } catch (err) {
      Logger.log(err);
    }
  }

  async validateOtp(mobilePhone: string, otp: string) {
    Logger.log(`Arsitag Verify OTP ${mobilePhone} ${otp}`);
    mobilePhone = this.normalizeMobilePhone(mobilePhone);
    const headersRequest = {
      'Content-Type': 'application/json',
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('arsitagApi.verifyOtpApiUrl'),
        {
          number: mobilePhone,
          otp: otp,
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
          //TODO: Set metadata and message
          throw new InvalidValidationException({});
        }),
      );

    const response = await lastValueFrom(result);
    if (
      !response ||
      response.status !== 200 ||
      !response.data
    ) {
      //TODO: Set metadata and message
      throw new InvalidValidationException({});
    }
  }
}
