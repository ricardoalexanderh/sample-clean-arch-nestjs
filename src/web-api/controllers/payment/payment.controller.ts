import { GenerateVACommand } from '@Application/payment/commands/impl/generate-va.command';
import { SimulateVAPaymentCommand } from '@Application/payment/commands/impl/simulate-va-payment.command';
import { VAPaymentCallbackCommand } from '@Application/payment/commands/impl/va-payment-callback.command';
import { BankTransferPaymentCallbackCommand } from '@Application/payment/commands/impl/bank-transfer-payment-callback.command';
import { GenerateVADto } from '@Application/payment/dtos/inputs/generate-va.dto';
import { SimulateVAPaymentDto } from '@Application/payment/dtos/inputs/simulate-va-payment.dto';
import { VAPaymentCallbackDto } from '@Application/payment/dtos/inputs/va-payment-callback.dto';
import { BankTransferPaymentCallbackDto } from '@Application/payment/dtos/inputs/bank-transfer-payment-callback.dto';
import { GetAllVABanksQuery } from '@Application/payment/queries/impl/get-all-va-banks.query';
import { Public } from '@WebApi/decorators/public.decorator';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Headers,
  Request,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UserRequestParam } from '@Application/common/dtos/user-request-param.dto';

@Controller('payment')
export class PaymentController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @ApiBearerAuth('access-token')
  @Get('va-banks')
  async getAllVABanks() {
    return this.queryBus.execute(new GetAllVABanksQuery({}));
  }

  @ApiBearerAuth('access-token')
  @Post('generate-va')
  @HttpCode(200)
  async generateVA(@Body() generateVADto: GenerateVADto, @Request() userRequestParam: UserRequestParam,) {
    return this.commandBus.execute(
      new GenerateVACommand({
        userId: userRequestParam.user.userId,
        ...generateVADto,
      }),
    );
  }

  /*@Public()
  @Get('simulate-va-payment')
  @HttpCode(200)
  async simulateVAPayment(*/
    /*@Query('invoiceNumber') invoiceNumber: string,
    @Query('vaNumber') vaNumber: string,
    @Query('paymentAmount') paymentAmount: number,*/
    /*@Query() simulateVAPaymentDto: SimulateVAPaymentDto,
  ) {
    return this.commandBus.execute(
      new SimulateVAPaymentCommand({
        ...simulateVAPaymentDto,
      }),
    );
  }*/

  @Public()
  @Post('va-payment-callback')
  @HttpCode(200)
  async vaPaymentCallback(
    @Headers('x-callback-token') callbackToken: string,
    @Headers('webhook-id') webhookId: string,
    @Body() vaPaymentCallbackDto: VAPaymentCallbackDto,
  ): Promise<any> {
    vaPaymentCallbackDto.callback_token = callbackToken;
    vaPaymentCallbackDto.webhook_id = webhookId;
    return this.commandBus.execute(
      new VAPaymentCallbackCommand({
        ...vaPaymentCallbackDto,
      }),
    );
  }

  @Public()
  @Post('bank-transfer-payment-callback')
  @HttpCode(200)
  async bankTransferPaymentCallback(
    @Headers('x-callback-token') callbackToken: string,
    @Headers('webhook-id') webhookId: string,
    @Body() bankTransferPaymentCallbackDto: BankTransferPaymentCallbackDto,
  ): Promise<any> {
    bankTransferPaymentCallbackDto.callback_token = callbackToken;
    bankTransferPaymentCallbackDto.webhook_id = webhookId;
    return this.commandBus.execute(
      new BankTransferPaymentCallbackCommand({
        ...bankTransferPaymentCallbackDto,
      }),
    );
  }
}
