import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class XenditPaymentGatewayService implements PaymentGatewayService {
  constructor(private readonly configService: ConfigService) {}

  async generateVA(name: string, bankCode: string, amount: number): Promise<string> {
    // Generate dynamic external ID with timestamp and random component
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const externalID = `arsipro-${timestamp}-${random}`;

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Xendit = require('xendit-node');
    const xendit = new Xendit({
      secretKey: this.configService.get<string>('xenditApi.secret'),
    });
    const { VirtualAcc } = xendit;
    const vaSpecificOptions = {};
    const va = new VirtualAcc(vaSpecificOptions);

    return await va
      .createFixedVA({
        externalID: externalID,
        bankCode: bankCode,
        name: name,//'ARSIpro',
        isSingleUse: true,
        isClosed: true,
        expectedAmt: amount,        
      })
      .then((data) => {
        if (data && data.account_number) {          
          return data.account_number;
        } else {
          throw new InternalServerException({
            errorMessage: `Xendit Generate VA Error - No account number returned. Response: ${JSON.stringify(data)}`,
          });
        }
      })
      .catch((error) => {
        throw new InternalServerException({
          errorMessage: `Xendit Generate VA Error: ${error.message || 'Unknown error'}`,
        });
      });
  }
}
