import {
  Controller,
  Post,
  Request,
  HttpCode,
  UseGuards,
  Body,
  Get,
  Delete,
  Param,
  Put,
} from '@nestjs/common';
import { UserProfileDto } from '@Application/user/dtos/outputs/user-profile.dto';
import { LocalAuthGuard } from '@WebApi/guards/local-auth.guard';
import { Public } from '@WebApi/decorators/public.decorator';
import { ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { LoginDto } from '@Application/user/dtos/inputs/login.dto';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { RegisterHODto } from '@Application/user/dtos/inputs/register-ho.dto';
import { RegisterHOInteractorCommand } from '@Application/user/commands/impl/register-ho-interactor.command';
import { SuccessResponseMessage } from '@WebApi/decorators/success-response-message.decorator';
import { RegisterProBankAccountDto } from '@Application/user/dtos/inputs/register-pro-bank-account.dto';
import { RegisterProBankAccountCommand } from '@Application/user/commands/impl/register-pro-bank-account.command';
import { SuccessResponseType } from '@WebApi/common/enums/success-response-type.enum';
import { ValidateOtpDto } from '@Application/user/dtos/inputs/validate-otp.dto';
import { ValidateOtpCommand } from '@Application/user/commands/impl/validate-otp.command';
import { ResendOtpDto } from '@Application/user/dtos/inputs/resend-otp.dto';
import { ResendOtpCommand } from '@Application/user/commands/impl/resend-otp.command';
import { UserRequestParam } from '@Application/common/dtos/user-request-param.dto';
import { GetProBankAccountQuery } from '@Application/user/queries/impl/get-pro-bank-account.query';
import { BankAccountId } from '@Application/common/dtos/bank-account-id.dto';
import { DeleteProBankAccountCommand } from '@Application/user/commands/impl/delete-pro-bank-account.command';
import { UpdateProfileDto } from '@Application/user/dtos/inputs/update-profile.dto';
import { UpdateProfileCommand } from '@Application/user/commands/impl/update-profile.command';
import { UpdateProBankAccountDto } from '@Application/user/dtos/inputs/update-pro-bank-account.dto';
import { UpdateProBankAccountCommand } from '@Application/user/commands/impl/update-pro-bank-account.command';
import { GetNotificationQuery } from '@Application/user/queries/impl/get-notification.query';
import { UpdateNotificationDto } from '@Application/user/dtos/inputs/update-notification.dto';
import { UpdateNotificationCommand } from '@Application/user/commands/impl/update-notification.command';
import { InjectRequestToBody } from '@WebApi/decorators/inject-request-to.decorator';
import { LogoutDto } from '@Application/user/dtos/inputs/logout.dto';
import { LogoutCommand } from '@Application/user/commands/impl/logout.command';
import { SendChatNotificationCommand } from '@Application/user/commands/impl/send-chat-notification.command';
import { SendChatNotificationDto } from '@Application/user/dtos/inputs/send-chat-notification.dto';
import { RefreshTokenDto } from '@Application/user/dtos/inputs/refresh-token.dto';
import { RefreshTokenCommand } from '@Application/user/commands/impl/refresh-token.command';
import { DeleteUserCommand } from '@Application/user/commands/impl/delete-user.command';

@Controller('user')
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiBody({ type: LoginDto })
  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(200)
  async login(@Request() req): Promise<UserProfileDto> {
    //The user profile data returned from login command
    return req.user;
  }

  @Public()
  @Post('ho')
  @HttpCode(201)
  @SuccessResponseMessage(SuccessResponseType.Created)
  async registerHO(
    @Body() registerHODto: RegisterHODto,
  ): Promise<UserProfileDto> {
    return this.commandBus.execute(
      new RegisterHOInteractorCommand({
        ...registerHODto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('pro/bank-account')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  @InjectRequestToBody()
  async registerBankAccount(
    @Body() registerProBankAccountDto: RegisterProBankAccountDto,
    @Request() userRequestParam: UserRequestParam,
  ) {
    await this.commandBus.execute(
      new RegisterProBankAccountCommand({
        userId: userRequestParam.user.userId,
        ...registerProBankAccountDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('validate-otp')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async validateOtp(@Body() validateOtpDto: ValidateOtpDto) {
    await this.commandBus.execute(
      new ValidateOtpCommand({
        ...validateOtpDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('resend-otp')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async resendOtp(
    @Body() resendOtpDto: ResendOtpDto,
    @Request() userRequestParam: UserRequestParam,
  ) {
    await this.commandBus.execute(
      new ResendOtpCommand({
        name: userRequestParam.user.name,
        ...resendOtpDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get('pro/bank-account')
  async getProBankAccount(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetProBankAccountQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Delete('pro/bank-account/:bankAccountId')
  @ApiParam({
    name: 'bankAccountId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.DeletedWithNoContent)
  async removeMember(@Param() requestParam: BankAccountId) {
    await this.commandBus.execute(
      new DeleteProBankAccountCommand({
        bankAccountId: requestParam.bankAccountId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put()
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  @InjectRequestToBody()
  async updateProfile(
    @Request() userRequestParam: UserRequestParam,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    await this.commandBus.execute(
      new UpdateProfileCommand({
        userId: userRequestParam.user.userId,
        ...updateProfileDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put('pro/bank-account/:bankAccountId')
  @ApiParam({
    name: 'bankAccountId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  @InjectRequestToBody()
  async updateProBankAccount(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: BankAccountId,
    @Body() updateProBankAccountDto: UpdateProBankAccountDto,
  ) {
    await this.commandBus.execute(
      new UpdateProBankAccountCommand({
        userId: userRequestParam.user.userId,
        bankAccountId: requestParam.bankAccountId,
        ...updateProBankAccountDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get('notification')
  async getNotification(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetNotificationQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('notification')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async updateNotification(
    @Request() userRequestParam: UserRequestParam,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    await this.commandBus.execute(
      new UpdateNotificationCommand({
        userId: userRequestParam.user.userId,
        ...updateNotificationDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('chat-notification')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async sendChatNotification(
    @Body() sendChatNotificationDto: SendChatNotificationDto,
  ) {
    await this.commandBus.execute(
      new SendChatNotificationCommand({
        ...sendChatNotificationDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('logout')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async logout(
    @Request() userRequestParam: UserRequestParam,
    @Body() logoutDto: LogoutDto,
  ) {
    await this.commandBus.execute(
      new LogoutCommand({
        userId: userRequestParam.user.userId,
        ...logoutDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('refresh-token')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async refreshToken(
    @Request() userRequestParam: UserRequestParam,
    @Body() refreshTokenDto: RefreshTokenDto,
  ) {
    await this.commandBus.execute(
      new RefreshTokenCommand({
        userId: userRequestParam.user.userId,
        ...refreshTokenDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Delete()
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.DeletedWithNoContent)
  async deleteUser(@Request() userRequestParam: UserRequestParam) {
    await this.commandBus.execute(
      new DeleteUserCommand({
        userId: userRequestParam.user.userId,
      }),
    );
  }
}
