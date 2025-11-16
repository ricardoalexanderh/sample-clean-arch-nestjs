import { LocalizationService } from '@Application/common/interfaces/localization.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';
import { GenerateVAHandler } from '@Application/payment/commands/handlers/generate-va.handler';
import { IsVaBankValidConstraint } from '@Application/master/dtos/validators/is-va-bank-valid.validator';
import { GetAllVABanksHandler } from '@Application/payment/queries/handlers/get-all-va-banks.handler';
import { XenditPaymentGatewayService } from '@Infrastructure/services/xendit-payment-gateway.service';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { ClassTransformerMapperService } from '@Infrastructure/services/class-transformer-mapper.service';
import { I18nLocalizationService } from '@Infrastructure/services/i18n-localization.service';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PaymentController } from '@WebApi/controllers/payment/payment.controller';
import { SimulateVAPaymentHandler } from '@Application/payment/commands/handlers/simulate-va-payment.handler';
import { VAPaymentCallbackHandler } from '@Application/payment/commands/handlers/va-payment-callback.handler';
import { PaymentPushNotificationSaga } from '@Application/payment/sagas/payment-push-notification.saga';
import { SendNotificationInvoicePaidHandler } from '@Application/payment/commands/handlers/send-notification-invoice-paid.handler';
import { SendNotificationInvoiceFullyPaidHandler } from '@Application/payment/commands/handlers/send-notification-invoice-fully-paid.handler';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { FirebasePushNotificationService } from '@Infrastructure/services/firebase-push-notification.service';
import { LogHistoryInvoicePaidHandler } from '@Application/payment/commands/handlers/log-history-invoice-paid.handler';
import { PaymentHistorySaga } from '@Application/payment/sagas/payment-history.saga';
import { SendEmailNotificationInvoiceFullyPaidHandler } from '@Application/payment/commands/handlers/send-email-notification-invoice-fully-paid.handler';
import { PaymentEmailNotificationSaga } from '@Application/payment/sagas/payment-email-notification.saga';
import { EmailService } from '@Application/common/interfaces/email.service';
import { MailchimpMandrillEmailService } from '@Infrastructure/services/mailchimp-mandrill-email.service';
import { SendEmailNotificationInvoicePaidHandler } from '@Application/payment/commands/handlers/send-email-notification-invoice-paid.handler';
import { BankTransferPaymentCallbackHandler } from '@Application/payment/commands/handlers/bank-transfer-payment-callback.handler';

export const CommandHandlers = [
  GenerateVAHandler,
  SimulateVAPaymentHandler,
  VAPaymentCallbackHandler,
  BankTransferPaymentCallbackHandler,
  SendNotificationInvoicePaidHandler,
  SendNotificationInvoiceFullyPaidHandler,
  LogHistoryInvoicePaidHandler,
  SendEmailNotificationInvoiceFullyPaidHandler,
  SendEmailNotificationInvoicePaidHandler,
];
export const EventHandlers = [];
export const Sagas = [PaymentPushNotificationSaga, PaymentHistorySaga, PaymentEmailNotificationSaga];
export const QueryHandlers = [GetAllVABanksHandler];
export const Validators = [IsVaBankValidConstraint];

@Module({
  imports: [CqrsModule],
  controllers: [PaymentController],
  providers: [
    ...Validators,
    PrismaRepository,
    ...QueryHandlers,
    ...EventHandlers,
    ...Sagas,
    ...CommandHandlers,
    {
      provide: LocalizationService,
      useClass: I18nLocalizationService,
    },
    {
      provide: MapperService,
      useClass: ClassTransformerMapperService,
    },
    {
      provide: PaymentGatewayService,
      useClass: XenditPaymentGatewayService,
    },
    {
      provide: PushNotificationService,
      useClass: FirebasePushNotificationService,
    },
    {
      provide: EmailService,
      useClass: MailchimpMandrillEmailService,
    },
  ],
})
export class PaymentModule {}
