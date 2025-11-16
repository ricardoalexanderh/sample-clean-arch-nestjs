import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';
import { FeeService } from '@Application/common/interfaces/fee.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { FeeApiResponseDto } from '@Application/project/dtos/outputs/fee-api-response.dto';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { catchError, lastValueFrom, map } from 'rxjs';

@Injectable()
export class ArsitagFeeService implements FeeService {
  constructor(
    private readonly mapperService: MapperService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async getFee(email: string, amount: number): Promise<FeeApiResponseDto> {
    const headersRequest = {
      'Content-Type': 'application/json',
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('arsitagApi.feeApiUrl'),
        {
          email: email.trim().toLowerCase(),
          project_value: amount,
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
            errorMessage: 'Get Arsitag Fee Error',
          });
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
      const feeApiResponseDto = this.mapperService.map<FeeApiResponseDto, any>(
        FeeApiResponseDto,
        response.data.data,
      );
      feeApiResponseDto.feePercentage = feeApiResponseDto.feePercentage
        ? feeApiResponseDto.feePercentage
        : 0;
      return feeApiResponseDto;
    } else {
      //TODO: Get from i18n
      throw new InternalServerException({
        errorMessage: 'Get Arsitag Fee Error',
      });
    }
  }
}
