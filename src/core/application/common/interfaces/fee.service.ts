import { FeeApiResponseDto } from '@Application/project/dtos/outputs/fee-api-response.dto';

export abstract class FeeService {
  abstract getFee(email: string, amount: number): Promise<FeeApiResponseDto>;
}
