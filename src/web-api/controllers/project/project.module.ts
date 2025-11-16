import { AuthService } from '@Application/common/interfaces/auth.service';
import { ChatService } from '@Application/common/interfaces/chat.service';
import { FeeService } from '@Application/common/interfaces/fee.service';
import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { LocalizationService } from '@Application/common/interfaces/localization.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';
import { IsProjectPurposeValidConstraint } from '@Application/master/dtos/validators/is-project-purpose-valid.validator';
import { IsProjectTypeValidConstraint } from '@Application/master/dtos/validators/is-project-type-valid.validator';
import { IsVaBankValidConstraint } from '@Application/master/dtos/validators/is-va-bank-valid.validator';
import { AcceptQuotationHandler } from '@Application/project/commands/handlers/accept-quotation.handler';
import { ApproveUpdateProgressHandler } from '@Application/project/commands/handlers/approve-update-progress.handler';
import { CancelUpdateProgressHandler } from '@Application/project/commands/handlers/cancel-update-progress.handler';
import { InviteMemberHandler } from '@Application/project/commands/handlers/invite-member.handler';
import { RatingInvoiceHandler } from '@Application/project/commands/handlers/rating-invoice.handler';
import { RatingProjectHandler } from '@Application/project/commands/handlers/rating-project.handler';
import { RejectQuotationHandler } from '@Application/project/commands/handlers/reject-quotation.handler';
import { RejectUpdateProgressHandler } from '@Application/project/commands/handlers/reject-update-progress.handler';
import { RemoveMemberHandler } from '@Application/project/commands/handlers/remove-member.handler';
import { SendInvoiceHandler } from '@Application/project/commands/handlers/send-invoice.handler';
import { SplitPaymentHandler } from '@Application/project/commands/handlers/split-payment.handler';
import { StopProjectHandler } from '@Application/project/commands/handlers/stop-project.handler';
import { SubmitQuotationHandler } from '@Application/project/commands/handlers/submit-quotation.handler';
import { UpdateMemberAccessHandler } from '@Application/project/commands/handlers/update-member-access.handler';
import { UpdateProgressHandler } from '@Application/project/commands/handlers/update-progress.handler';
import { UploadTransferReceiptHandler } from '@Application/project/commands/handlers/upload-transfer-receipt.handler';
import { WithdrawDepositHandler } from '@Application/project/commands/handlers/withdraw-deposit.handler';
import { IsDocumentValidConstraint } from '@Application/project/dtos/validators/is-document-valid.validator';
import { IsInvoiceValidConstraint } from '@Application/project/dtos/validators/is-invoice-valid.validator';
import { IsJobValidConstraint } from '@Application/project/dtos/validators/is-job-valid.validator';
import { IsMemberValidConstraint } from '@Application/project/dtos/validators/is-member-valid.validator';
import { IsMessageAlreadyExistConstraint } from '@Application/project/dtos/validators/is-message-exists.validator';
import { IsMessageValidConstraint } from '@Application/project/dtos/validators/is-message-valid.validator';
import { IsPaymentStageValidConstraint } from '@Application/project/dtos/validators/is-payment-stage-valid.validator';
import { IsProjectValidConstraint } from '@Application/project/dtos/validators/is-project-valid.validator';
import { GetCompletedHOHandler } from '@Application/project/queries/handlers/get-completed-ho.handler';
import { GetDepositBalanceHandler } from '@Application/project/queries/handlers/get-deposit-balance.handler';
import { GetHistoryHandler } from '@Application/project/queries/handlers/get-history.handler';
import { GetInProgressHOHandler } from '@Application/project/queries/handlers/get-in-progress-ho.handler';
import { GetJobListHandler } from '@Application/project/queries/handlers/get-job-list.handler';
import { GetInProgressProHandler } from '@Application/project/queries/handlers/get-in-progress-pro.handler';
import { GetProjectDetailHandler } from '@Application/project/queries/handlers/get-project-detail.handler';
import { GetProjectFileHandler } from '@Application/project/queries/handlers/get-project-file.handler';
import { GetProjectListHandler } from '@Application/project/queries/handlers/get-project-list.handler';
import { GetProjectMemberHandler } from '@Application/project/queries/handlers/get-project-member.handler';
import { GetProjectSummaryHandler } from '@Application/project/queries/handlers/get-project-summary.handler';
import { GetTransferHowToPayHandler } from '@Application/project/queries/handlers/get-transfer-how-to-pay.handler';
import { GetUpdateProgressStatusHandler } from '@Application/project/queries/handlers/get-update-progress-status.handler';
import { GetVaHowToPayHandler } from '@Application/project/queries/handlers/get-va-how-to-pay.handler';
import { ArsitagAuthService } from '@Infrastructure/auth/arsitag-auth.service';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { ArsitagFeeService } from '@Infrastructure/services/arsitag-fee.service';
import { AwsS3FileStorageService } from '@Infrastructure/services/aws-s3-file-storage.service';
import { ClassTransformerMapperService } from '@Infrastructure/services/class-transformer-mapper.service';
import { I18nLocalizationService } from '@Infrastructure/services/i18n-localization.service';
import { QiscusChatService } from '@Infrastructure/services/qiscus-chat.service';
import { XenditPaymentGatewayService } from '@Infrastructure/services/xendit-payment-gateway.service';
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ProjectController } from '@WebApi/controllers/project/project.controller';
import { GetCompletedProHandler } from '@Application/project/queries/handlers/get-completed-pro.handler';
import { SubmitAdditionalQuotationHandler } from '@Application/project/commands/handlers/submit-additional-quotation.handler';
import { DeletePaymentStageHandler } from '@Application/project/commands/handlers/delete-payment-stage.handler';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { FirebasePushNotificationService } from '@Infrastructure/services/firebase-push-notification.service';
import { ProjectPushNotificationSaga } from '@Application/project/sagas/project-push-notification.saga';
import { SendNotificationSendQuotationHandler } from '@Application/project/commands/handlers/send-notification-send-quotation.handler';
import { SendNotificationAcceptQuotationHandler } from '@Application/project/commands/handlers/send-notification-accept-quotation.handler';
import { SendNotificationRejectQuotationHandler } from '@Application/project/commands/handlers/send-notification-reject-quotation.handler';
import { SendNotificationProjectCompletedHandler } from '@Application/project/commands/handlers/send-notification-project-completed.handler';
import { SendNotificationSendAdditionalJobHandler } from '@Application/project/commands/handlers/send-notification-send-additional-job.handler';
import { SendNotificationAcceptAdditionalJobHandler } from '@Application/project/commands/handlers/send-notification-accept-additional-job.handler';
import { SendNotificationRejectAdditionalJobHandler } from '@Application/project/commands/handlers/send-notification-reject-additional-job.handler';
import { SendNotificationProjectRetentionCompletedHandler } from '@Application/project/commands/handlers/send-notification-project-retention-completed.handler';
import { SendNotificationProjectRetentionStartedHandler } from '@Application/project/commands/handlers/send-notification-project-retention-started.handler';
import { SendNotificationSendInvoiceHandler } from '@Application/project/commands/handlers/send-notification-send-invoice.handler';
import { SendNotificationInviteMemberHandler } from '@Application/project/commands/handlers/send-notification-invite-member.handler';
import { SendNotificationGrantMemberApprovalAccessHandler } from '@Application/project/commands/handlers/send-notification-grant-member-approval-access.handler';
import { SendNotificationWithdrawDepositHandler } from '@Application/project/commands/handlers/send-notification-withdraw-deposit.handler';
import { LogHistoryAcceptQuotationHandler } from '@Application/project/commands/handlers/log-history-accept-quotation.handler';
import { ProjectHistorySaga } from '@Application/project/sagas/project-history.saga';
import { LogHistoryProjectCompletedHandler } from '@Application/project/commands/handlers/log-history-project-completed.handler';
import { LogHistorySendAdditionalJobHandler } from '@Application/project/commands/handlers/log-history-send-additional-job.handler';
import { LogHistoryAcceptAdditionalJobHandler } from '@Application/project/commands/handlers/log-history-accept-additional-job.handler';
import { LogHistoryRejectAdditionalJobHandler } from '@Application/project/commands/handlers/log-history-reject-additional-job.handler';
import { LogHistoryUpdateProgressHandler } from '@Application/project/commands/handlers/log-history-update-progress.handler';
import { LogHistoryRejectUpdateProgressHandler } from '@Application/project/commands/handlers/log-history-reject-update-progress.handler';
import { LogHistoryApproveUpdateProgressHandler } from '@Application/project/commands/handlers/log-history-approve-update-progress.handler';
import { LogHistoryProjectRetentionStartedHandler } from '@Application/project/commands/handlers/log-history-project-retention-started.handler';
import { LogHistoryProjectRetentionCompletedHandler } from '@Application/project/commands/handlers/log-history-project-retention-completed.handler';
import { LogHistoryWithdrawDepositHandler } from '@Application/project/commands/handlers/log-history-withdraw-deposit.handler';
import { LogHistoryInviteMemberHandler } from '@Application/project/commands/handlers/log-history-invite-member.handler';
import { LogHistoryGrantMemberApprovalAccessHandler } from '@Application/project/commands/handlers/log-history-grant-member-approval-access.handler';
import { PaymentReminderH5Cron } from '@Application/project/cron/payment-reminder-h5.cron';
import { ScheduleModule } from '@nestjs/schedule';
import { PaymentReminderH1Cron } from '@Application/project/cron/payment-reminder-h1.cron';
import { ProjectRetentionEndCron } from '@Application/project/cron/project-retention-end.cron';
import { IsAdditionalDocumentValidConstraint } from '@Application/project/dtos/validators/is-additional-document-valid.validator';
import { GetProjectAdditionalFileHandler } from '@Application/project/queries/handlers/get-project-additional-file.handler';
import { GcpFileStorageService } from '@Infrastructure/services/gcp-file-storage.service';
import { ProjectEmailNotificationSaga } from '@Application/project/sagas/project-email-notification.saga';
import { EmailService } from '@Application/common/interfaces/email.service';
import { MailchimpMandrillEmailService } from '@Infrastructure/services/mailchimp-mandrill-email.service';
import { SendEmailNotificationSendQuotationHandler } from '@Application/project/commands/handlers/send-email-notification-send-quotation.handler';
import { SendEmailNotificationAcceptQuotationHandler } from '@Application/project/commands/handlers/send-email-notification-accept-quotation.handler';
import { SendEmailNotificationProjectCompletedHandler } from '@Application/project/commands/handlers/send-email-notification-project-completed.handler';
import { SendEmailNotificationAcceptAdditionalJobHandler } from '@Application/project/commands/handlers/send-email-notification-accept-additional-job.handler';
import { SendEmailNotificationProjectRetentionStartedHandler } from '@Application/project/commands/handlers/send-email-notification-project-retention-started.handler';
import { SendEmailNotificationProjectRetentionCompletedHandler } from '@Application/project/commands/handlers/send-email-notification-project-retention-completed.handler';
import { SendEmailNotificationSendInvoiceHandler } from '@Application/project/commands/handlers/send-email-notification-send-invoice.handler';
import { SendEmailNotificationWithdrawDepositHandler } from '@Application/project/commands/handlers/send-email-notification-withdraw-deposit.handler';
import { TestFindOrCreateOwnerHandler } from '@Application/project/commands/handlers/test-find-or-create-owner.handler';

export const CommandHandlers = [
  SubmitQuotationHandler,
  AcceptQuotationHandler,
  RejectQuotationHandler,
  SendInvoiceHandler,
  SplitPaymentHandler,
  UploadTransferReceiptHandler,
  InviteMemberHandler,
  RemoveMemberHandler,
  UpdateMemberAccessHandler,
  UpdateProgressHandler,
  ApproveUpdateProgressHandler,
  RejectUpdateProgressHandler,
  CancelUpdateProgressHandler,
  RatingInvoiceHandler,
  RatingProjectHandler,
  StopProjectHandler,
  WithdrawDepositHandler,
  SubmitAdditionalQuotationHandler,
  DeletePaymentStageHandler,
  SendNotificationSendQuotationHandler,
  SendNotificationAcceptQuotationHandler,
  SendNotificationRejectQuotationHandler,
  SendNotificationProjectCompletedHandler,
  SendNotificationSendAdditionalJobHandler,
  SendNotificationAcceptAdditionalJobHandler,
  SendNotificationRejectAdditionalJobHandler,
  SendNotificationProjectRetentionCompletedHandler,
  SendNotificationProjectRetentionStartedHandler,
  SendNotificationSendInvoiceHandler,
  SendNotificationInviteMemberHandler,
  SendNotificationGrantMemberApprovalAccessHandler,
  SendNotificationWithdrawDepositHandler,
  LogHistoryAcceptQuotationHandler,
  LogHistoryProjectCompletedHandler,
  LogHistorySendAdditionalJobHandler,
  LogHistoryAcceptAdditionalJobHandler,
  LogHistoryRejectAdditionalJobHandler,
  LogHistoryUpdateProgressHandler,
  LogHistoryRejectUpdateProgressHandler,
  LogHistoryApproveUpdateProgressHandler,
  LogHistoryProjectRetentionStartedHandler,
  LogHistoryProjectRetentionCompletedHandler,
  LogHistoryWithdrawDepositHandler,
  LogHistoryInviteMemberHandler,
  LogHistoryGrantMemberApprovalAccessHandler,
  SendEmailNotificationSendQuotationHandler,
  SendEmailNotificationAcceptQuotationHandler,
  SendEmailNotificationProjectCompletedHandler,
  SendEmailNotificationAcceptAdditionalJobHandler,
  SendEmailNotificationProjectRetentionStartedHandler,
  SendEmailNotificationProjectRetentionCompletedHandler,
  SendEmailNotificationSendInvoiceHandler,
  SendEmailNotificationWithdrawDepositHandler,
  TestFindOrCreateOwnerHandler,
];
export const EventHandlers = [];
export const Sagas = [ProjectPushNotificationSaga, ProjectHistorySaga, ProjectEmailNotificationSaga];
export const QueryHandlers = [
  GetInProgressProHandler,
  GetCompletedProHandler,
  GetInProgressHOHandler,
  GetCompletedHOHandler,
  GetProjectSummaryHandler,
  GetProjectDetailHandler,
  GetProjectAdditionalFileHandler,
  GetProjectFileHandler,
  GetVaHowToPayHandler,
  GetTransferHowToPayHandler,
  GetProjectMemberHandler,
  GetProjectListHandler,
  GetJobListHandler,
  GetUpdateProgressStatusHandler,
  GetHistoryHandler,
  GetDepositBalanceHandler,
];
export const Validators = [
  IsVaBankValidConstraint,
  IsProjectPurposeValidConstraint,
  IsProjectTypeValidConstraint,
  IsProjectValidConstraint,
  IsAdditionalDocumentValidConstraint,
  IsDocumentValidConstraint,
  IsInvoiceValidConstraint,
  IsPaymentStageValidConstraint,
  IsMemberValidConstraint,
  IsJobValidConstraint,
  IsMessageValidConstraint,
  IsMessageAlreadyExistConstraint,
];

@Module({
  imports: [HttpModule, CqrsModule, ScheduleModule.forRoot()],
  controllers: [ProjectController],
  providers: [
    ...Validators,
    PrismaRepository,
    ...QueryHandlers,
    ...EventHandlers,
    ...Sagas,
    ...CommandHandlers,
    PaymentReminderH1Cron,
    PaymentReminderH5Cron,
    ProjectRetentionEndCron,
    {
      provide: LocalizationService,
      useClass: I18nLocalizationService,
    },
    {
      provide: MapperService,
      useClass: ClassTransformerMapperService,
    },
    {
      provide: FeeService,
      useClass: ArsitagFeeService,
    },
    {
      provide: FileStorageService,
      //useClass: AwsS3FileStorageService,
      useClass: GcpFileStorageService,
    },
    {
      provide: ChatService,
      useClass: QiscusChatService,
    },
    {
      provide: PaymentGatewayService,
      useClass: XenditPaymentGatewayService,
    },
    {
      provide: AuthService,
      useClass: ArsitagAuthService,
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
export class ProjectModule {}
