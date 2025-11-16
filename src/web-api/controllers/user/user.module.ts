import { Module } from '@nestjs/common';
import { UserController } from '@WebApi/controllers/user/user.controller';
import { LoginInteractorHandler } from '@Application/user/commands/handlers/login-interactor.handler';
import { CqrsModule } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LoginApiHandler } from '@Application/user/commands/handlers/login-api.handler';
import { CreateHOUserHandler } from '@Application/user/commands/handlers/create-ho-user.handler';
import { CreateProUserHandler } from '@Application/user/commands/handlers/create-pro-user.handler';
import { AuthService } from '@Application/common/interfaces/auth.service';
import { ArsitagAuthService } from '@Infrastructure/auth/arsitag-auth.service';
import { LocalizationService } from '@Application/common/interfaces/localization.service';
import { I18nLocalizationService } from '@Infrastructure/services/i18n-localization.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { ClassTransformerMapperService } from '@Infrastructure/services/class-transformer-mapper.service';
import { PassportModule } from '@nestjs/passport';
import { PassportLocalStrategy } from '@Infrastructure/auth/passport-local.strategy';
import { JwtModule } from '@nestjs/jwt';
import { JWT } from '@Infrastructure/common/auth.constants';
import { JwtStrategy } from '@Infrastructure/auth/jwt.strategy';
import { UpdateUserHandler } from '@Application/user/commands/handlers/update-user.handler';
import { OtpService } from '@Application/common/interfaces/otp.service';
import { VerihubsOtpService } from '@Infrastructure/auth/verihubs-otp.service';
import { UserSaga } from '@Application/user/sagas/user.saga';
import { SendOtpHandler } from '@Application/user/commands/handlers/send-otp.handler';
import { RegisterHOApiHandler } from '@Application/user/commands/handlers/register-ho-api.handler';
import { RegisterHOInteractorHandler } from '@Application/user/commands/handlers/register-ho-interactor.handler';
import { RegisterProBankAccountHandler } from '@Application/user/commands/handlers/register-pro-bank-account.handler';
import { ValidateOtpHandler } from '@Application/user/commands/handlers/validate-otp.handler';
import { HttpModule } from '@nestjs/axios/dist';
import { JwtService } from '@Application/common/interfaces/jwt.service';
import { PassportJwtService } from '@Infrastructure/auth/passport-jwt.service';
import { IsBankValidConstraint } from '@Application/master/dtos/validators/is-bank-valid.validator';
import { IsBankAccountAlreadyExistConstraint } from '@Application/user/dtos/validators/is-bank-account-exists.validator';
import { ResendOtpHandler } from '@Application/user/commands/handlers/resend-otp.handler';
import { GetProBankAccountHandler } from '@Application/user/queries/handlers/get-pro-bank-account.handler';
import { DeleteProBankAccountHandler } from '@Application/user/commands/handlers/delete-pro-bank-account.handler';
import { IsEmailAlreadyExistConstraint } from '@Application/user/dtos/validators/is-email-exists.validator';
import { IsMobilePhoneAlreadyExistConstraint } from '@Application/user/dtos/validators/is-mobile-phone-exists.validator';
import { UpdateProfileHandler } from '@Application/user/commands/handlers/update-profile.handler';
import { UpdateProBankAccountHandler } from '@Application/user/commands/handlers/update-pro-bank-account.handler';
import { IsBankAccountValidConstraint } from '@Application/user/dtos/validators/is-bank-account-valid.validator';
import { GetNotificationHandler } from '@Application/user/queries/handlers/get-notification.handler';
import { UpdateNotificationHandler } from '@Application/user/commands/handlers/update-notification.handler';
import { LogoutHandler } from '@Application/user/commands/handlers/logout.handler';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { FirebasePushNotificationService } from '@Infrastructure/services/firebase-push-notification.service';
import { SendChatNotificationHandler } from '@Application/user/commands/handlers/send-chat-notification.handler';
import { IsJobValidConstraint } from '@Application/project/dtos/validators/is-job-valid.validator';
import { SendNotificationAddBankAccountHandler } from '@Application/user/commands/handlers/send-notification-add-bank-account.handler';
import { SendNotificationUpdateBankAccountHandler } from '@Application/user/commands/handlers/send-notification-update-bank-account.handler';
import { SendNotificationDeleteBankAccountHandler } from '@Application/user/commands/handlers/send-notification-delete-bank-account.handler';
import { UserPushNotificationSaga } from '@Application/user/sagas/user-push-notification.saga';
import { LogHistoryAddBankAccountHandler } from '@Application/user/commands/handlers/log-history-add-bank-account.handler';
import { LogHistoryDeleteBankAccountHandler } from '@Application/user/commands/handlers/log-history-delete-bank-account.handler';
import { LogHistoryUpdateBankAccountHandler } from '@Application/user/commands/handlers/log-history-update-bank-account.handler';
import { RefreshTokenHandler } from '@Application/user/commands/handlers/refresh-token.handler';
import { DeleteUserHandler } from '@Application/user/commands/handlers/delete-user.handler';
import { ArsitagOtpService } from '@Infrastructure/auth/arsitag-otp.service';

export const QueryHandlers = [GetProBankAccountHandler, GetNotificationHandler];
export const EventHandlers = [];
export const Sagas = [UserSaga, UserPushNotificationSaga];
export const CommandHandlers = [
  LoginInteractorHandler,
  CreateHOUserHandler,
  CreateProUserHandler,
  LoginApiHandler,
  RegisterHOApiHandler,
  RegisterProBankAccountHandler,
  RegisterHOInteractorHandler,
  UpdateUserHandler,
  SendOtpHandler,
  ValidateOtpHandler,
  ResendOtpHandler,
  DeleteProBankAccountHandler,
  UpdateProfileHandler,
  UpdateProBankAccountHandler,
  UpdateNotificationHandler,
  LogoutHandler,
  SendChatNotificationHandler,
  SendNotificationAddBankAccountHandler,
  SendNotificationUpdateBankAccountHandler,
  SendNotificationDeleteBankAccountHandler,
  LogHistoryAddBankAccountHandler,
  LogHistoryUpdateBankAccountHandler,
  LogHistoryDeleteBankAccountHandler,
  RefreshTokenHandler,
  DeleteUserHandler,
];
export const Validators = [
  IsBankValidConstraint,
  IsBankAccountValidConstraint,
  IsBankAccountAlreadyExistConstraint,
  IsEmailAlreadyExistConstraint,
  IsMobilePhoneAlreadyExistConstraint,
  IsJobValidConstraint,
];

@Module({
  imports: [
    HttpModule,
    CqrsModule,
    PassportModule,
    JwtModule.register({
      secret: JWT.SECRET,
      //signOptions: { expiresIn: '60s' },
    }),
  ],
  controllers: [UserController],
  providers: [
    PassportLocalStrategy,
    JwtStrategy,
    ...Validators,
    PrismaRepository,
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
    ...Sagas,
    {
      provide: LocalizationService,
      useClass: I18nLocalizationService,
    },
    {
      provide: AuthService,
      useClass: ArsitagAuthService,
    },
    {
      provide: MapperService,
      useClass: ClassTransformerMapperService,
    },
    /*{
      provide: OtpService,
      useClass: VerihubsOtpService,
    },*/
    {
      provide: OtpService,
      useClass: ArsitagOtpService,
    },
    {
      provide: JwtService,
      useClass: PassportJwtService,
    },
    {
      provide: PushNotificationService,
      useClass: FirebasePushNotificationService,
    },
  ],
})
export class UserModule {}
