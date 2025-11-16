import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';
import { InvalidValidationException } from '@Application/common/exceptions/invalid-validation.exception';
import { OtpService } from '@Application/common/interfaces/otp.service';
import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { catchError, lastValueFrom, map } from 'rxjs';

@Injectable()
export class VerihubsOtpService implements OtpService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  normalizeMobilePhone(mobilePhone: string): string {
    // Remove leading +
    if (mobilePhone.startsWith('+')) {
      return `${mobilePhone.slice(1)}`;
    }
    // Remove 0 and add 62 for Indonesian numbers
    if (mobilePhone.startsWith('0')) {
      let msisdn = mobilePhone.substring(1);
      msisdn = '62' + msisdn;
      return msisdn;
    }
    return mobilePhone;
    /*let msisdn = mobilePhone;
    msisdn = msisdn.startsWith('+') ? msisdn.substring(1) : msisdn;
    msisdn = msisdn.startsWith('0') ? msisdn.substring(1) : msisdn;
    msisdn = msisdn.startsWith('62') ? msisdn : '62' + msisdn;

    return msisdn;*/
  }

  generateOtp(): string {
    //return '1234';
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  async sendOtp(mobilePhone: string, name: string) {
    try {
      Logger.log(`Verihubs Send OTP ${mobilePhone} ${name}`);
      mobilePhone = this.normalizeMobilePhone(mobilePhone);
      const headersRequest = {
        'Content-Type': 'application/json',
        'App-ID': this.configService.get<string>('verihubsApi.appId'),
        'API-Key': this.configService.get<string>('verihubsApi.apiKey'),
      };
      const result = this.httpService
        .post(
          this.configService.get<string>('verihubsApi.sendOtpApiUrl'),
          {
            msisdn: mobilePhone,
            otp: this.generateOtp(),
            //template: '$OTP',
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
              errorMessage: 'Verihubs Send OTP Error',
            });
          }),
        );

      const response = await lastValueFrom(result);
      if (
        !response ||
        response.status !== 201 ||
        !response.data ||
        !response.data.otp
      ) {
        //TODO: Get from i18n
        throw new InternalServerException({
          errorMessage: 'Verihubs Send OTP Error',
        });
      }
    } catch (err) {
      Logger.log(err);
    }
  }

  async validateOtp(mobilePhone: string, otp: string) {
    Logger.log(`Verihubs Validate ${mobilePhone} ${otp}`);
    mobilePhone = this.normalizeMobilePhone(mobilePhone);
    const headersRequest = {
      'Content-Type': 'application/json',
      'App-ID': this.configService.get<string>('verihubsApi.appId'),
      'API-Key': this.configService.get<string>('verihubsApi.apiKey'),
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('verihubsApi.verifyOtpApiUrl'),
        {
          msisdn: mobilePhone,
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
      !response.data ||
      response.data.message !== 'OTP has been verified'
    ) {
      //TODO: Set metadata and message
      throw new InvalidValidationException({});
    }
  }
}
