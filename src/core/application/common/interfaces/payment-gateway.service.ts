export abstract class PaymentGatewayService {
  abstract generateVA(name: string, bankCode: string, amount: number): Promise<string>;
}
