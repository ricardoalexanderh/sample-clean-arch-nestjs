import { ProjectDocumentId } from '@Application/common/dtos/project-document-id.dto';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { ProjectInvoiceId } from '@Application/common/dtos/project-invoice-id.dto';
import { ProjectInvoiceStageBankId } from '@Application/common/dtos/project-invoice-stage-bank-id.dto';
import { ProjectInvoiceStageVaBankId } from '@Application/common/dtos/project-invoice-stage-va-bank-id.dto';
import { ProjectJobId } from '@Application/common/dtos/project-job-id.dto';
import { ProjectJobMessageId } from '@Application/common/dtos/project-job-message-id.dto';
import { ProjectMemberId } from '@Application/common/dtos/project-member-id.dto';
import { UserRequestParam } from '@Application/common/dtos/user-request-param.dto';
import { AcceptQuotationCommand } from '@Application/project/commands/impl/accept-quotation.command';
import { ApproveUpdateProgressCommand } from '@Application/project/commands/impl/approve-update-progress.command';
import { CancelUpdateProgressCommand } from '@Application/project/commands/impl/cancel-update-progress.command';
import { InviteMemberCommand } from '@Application/project/commands/impl/invite-member.command';
import { RatingInvoiceCommand } from '@Application/project/commands/impl/rating-invoice.command';
import { RatingProjectCommand } from '@Application/project/commands/impl/rating-project.command';
import { RejectQuotationCommand } from '@Application/project/commands/impl/reject-quotation.command';
import { RejectUpdateProgressCommand } from '@Application/project/commands/impl/reject-update-progress.command';
import { RemoveMemberCommand } from '@Application/project/commands/impl/remove-member.command';
import { SendInvoiceCommand } from '@Application/project/commands/impl/send-invoice.command';
import { SplitPaymentCommand } from '@Application/project/commands/impl/split-payment.command';
import { StopProjectCommand } from '@Application/project/commands/impl/stop-project.command';
import { SubmitQuotationCommand } from '@Application/project/commands/impl/submit-quotation.command';
import { UpdateMemberAccessCommand } from '@Application/project/commands/impl/update-member-access.command';
import { UpdateProgressCommand } from '@Application/project/commands/impl/update-progress.command';
import { UploadTransferReceiptCommand } from '@Application/project/commands/impl/upload-transfer-receipt.command';
import { WithdrawDepositCommand } from '@Application/project/commands/impl/withdraw-deposit.command';
import { InviteMemberDto } from '@Application/project/dtos/inputs/invite-member.dto';
import { RatingInvoiceDto } from '@Application/project/dtos/inputs/rating-invoice.dto';
import { RatingProjectDto } from '@Application/project/dtos/inputs/rating-project.dto';
import { RejectQuotationDto } from '@Application/project/dtos/inputs/reject-quotation.dto';
import { SplitPaymentDto } from '@Application/project/dtos/inputs/split-payment.dto';
import { StopProjectDto } from '@Application/project/dtos/inputs/stop-project.dto';
import { SubmitQuotationDto } from '@Application/project/dtos/inputs/submit-quotation.dto';
import { UpdateMemberAccessDto } from '@Application/project/dtos/inputs/update-member-access.dto';
import { UpdateProgressDto } from '@Application/project/dtos/inputs/update-progress.dto';
import { UploadTransferReceiptDto } from '@Application/project/dtos/inputs/upload-transfer-receipt.dto';
import { WithdrawDepositDto } from '@Application/project/dtos/inputs/withdraw-deposit.dto';
import { GetCompletedHOQuery } from '@Application/project/queries/impl/get-completed-ho.query';
import { GetDepositBalanceQuery } from '@Application/project/queries/impl/get-deposit-balance.query';
import { GetHistoryQuery } from '@Application/project/queries/impl/get-history.query';
import { GetInProgressHOQuery } from '@Application/project/queries/impl/get-in-progress-ho.query';
import { GetJobListQuery } from '@Application/project/queries/impl/get-job-list.query';
import { GetInProgressProQuery } from '@Application/project/queries/impl/get-in-progress-pro.query';
import { GetProjectDetailQuery } from '@Application/project/queries/impl/get-project-detail.query';
import { GetProjectFileQuery } from '@Application/project/queries/impl/get-project-file.query';
import { GetProjectListQuery } from '@Application/project/queries/impl/get-project-list.query';
import { GetProjectMemberQuery } from '@Application/project/queries/impl/get-project-member.query';
import { GetProjectSummaryQuery } from '@Application/project/queries/impl/get-project-summary.query';
import { GetTransferHowToPayQuery } from '@Application/project/queries/impl/get-transfer-how-to-pay.query';
import { GetUpdateProgressStatusQuery } from '@Application/project/queries/impl/get-update-progress-status.query';
import { GetVaHowToPayQuery } from '@Application/project/queries/impl/get-va-how-to-pay.query';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Request,
  Res,
} from '@nestjs/common';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SuccessResponseType } from '@WebApi/common/enums/success-response-type.enum';
import { SuccessResponseMessage } from '@WebApi/decorators/success-response-message.decorator';
import type { Response } from 'express';
import { GetCompletedProQuery } from '@Application/project/queries/impl/get-completed-pro.query';
import { SubmitAdditionalQuotationDto } from '@Application/project/dtos/inputs/submit-additional-quotation.dto';
import { SubmitAdditionalQuotationCommand } from '@Application/project/commands/impl/submit-additional-quotation.command';
import { ProjectInvoiceStageId } from '@Application/common/dtos/project-invoice-stage-id.dto';
import { DeletePaymentStageCommand } from '@Application/project/commands/impl/delete-payment-stage.command';
import { ProjectAdditionalDocumentId } from '@Application/common/dtos/project-additional-document-id.dto';
import { GetProjectAdditionalFileQuery } from '@Application/project/queries/impl/get-project-additional-file.query';
import { TestFindOrCreateOwnerDto } from '@Application/project/dtos/inputs/test-find-or-create-owner.dto';
import { TestFindOrCreateOwnerCommand } from '@Application/project/commands/impl/test-find-or-create-owner.command';

@Controller('project')
export class ProjectController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @ApiBearerAuth('access-token')
  @Get('in-progress/pro')
  async getInProgressPro(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetInProgressProQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get('completed/pro')
  async getCompletedPro(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetCompletedProQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get('in-progress/ho')
  async getInProgressHO(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetInProgressHOQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get('completed/ho')
  async getCompletedHO(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetCompletedHOQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get('in-progress/list')
  async getProjectList(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetProjectListQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get(':projectId/job')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  async getJobList(@Param() requestParam: ProjectId) {
    return this.queryBus.execute(
      new GetJobListQuery({
        projectId: requestParam.projectId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('quotation')
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.CreatedWithNoContent)
  async submitQuotation(
    @Body() submitQuotationDto: SubmitQuotationDto,
    @Request() userRequestParam: UserRequestParam,
  ) {
    await this.commandBus.execute(
      new SubmitQuotationCommand({
        userId: userRequestParam.user.userId,
        ...submitQuotationDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/quotation')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async resubmitQuotation(
    @Body() submitQuotationDto: SubmitQuotationDto,
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
  ) {
    await this.commandBus.execute(
      new SubmitQuotationCommand({
        projectId: requestParam.projectId,
        userId: userRequestParam.user.userId,
        ...submitQuotationDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/accept')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async acceptQuotation(@Param() requestParam: ProjectId) {
    await this.commandBus.execute(
      new AcceptQuotationCommand({
        projectId: requestParam.projectId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/revise')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async rejectQuotation(
    @Param() requestParam: ProjectId,
    @Body() rejectQuotationDto: RejectQuotationDto,
  ) {
    await this.commandBus.execute(
      new RejectQuotationCommand({
        projectId: requestParam.projectId,
        notes: rejectQuotationDto.notes,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @Get(':projectId/summary')
  async getProjectSummary(@Param() requestParam: ProjectId) {
    return this.queryBus.execute(
      new GetProjectSummaryQuery({
        projectId: requestParam.projectId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @Get(':projectId')
  async getProjectDetail(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
  ) {
    return this.queryBus.execute(
      new GetProjectDetailQuery({
        userId: userRequestParam.user.userId,
        projectId: requestParam.projectId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get(':projectId/member')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  async getMember(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
  ) {
    return this.queryBus.execute(
      new GetProjectMemberQuery({
        userId: userRequestParam.user.userId,
        projectId: requestParam.projectId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'documentId',
    type: Number,
  })
  @Get(':projectId/document/:documentId/file')
  async getProjectFile(
    @Param() requestParam: ProjectDocumentId,
    @Res() res: Response,
  ) {
    res.attachment();
    res.send(
      await this.queryBus.execute(
        new GetProjectFileQuery({
          projectId: requestParam.projectId,
          documentId: requestParam.documentId,
        }),
      ),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'documentId',
    type: Number,
  })
  @Get(':projectId/additional-document/:documentId/file')
  async getProjectAdditionalFile(
    @Param() requestParam: ProjectAdditionalDocumentId,
    @Res() res: Response,
  ) {
    res.attachment();
    res.send(
      await this.queryBus.execute(
        new GetProjectAdditionalFileQuery({
          projectId: requestParam.projectId,
          documentId: requestParam.documentId,
        }),
      ),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @Post(':projectId/invoice/:invoiceId/send')
  async sendInvoice(@Param() requestParam: ProjectInvoiceId) {
    return this.commandBus.execute(
      new SendInvoiceCommand({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @ApiParam({
    name: 'stageId',
    type: Number,
  })
  @ApiParam({
    name: 'bankId',
    type: Number,
  })
  @Get(':projectId/invoice/:invoiceId/stage/:stageId/va/:bankId')
  async getVaHowToPay(@Param() requestParam: ProjectInvoiceStageVaBankId) {
    return this.queryBus.execute(
      new GetVaHowToPayQuery({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        stageId: requestParam.stageId,
        bankId: requestParam.bankId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @ApiParam({
    name: 'stageId',
    type: Number,
  })
  @ApiParam({
    name: 'bankId',
    type: Number,
  })
  @Get(':projectId/invoice/:invoiceId/stage/:stageId/transfer/:bankId')
  async getTransferHowToPay(@Param() requestParam: ProjectInvoiceStageBankId) {
    return this.queryBus.execute(
      new GetTransferHowToPayQuery({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        stageId: requestParam.stageId,
        bankId: requestParam.bankId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post(':projectId/invoice/:invoiceId/stage')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  async splitPayment(
    @Param() requestParam: ProjectInvoiceId,
    @Body() splitPaymentDto: SplitPaymentDto,
  ) {
    return this.commandBus.execute(
      new SplitPaymentCommand({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        ...splitPaymentDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post(
    ':projectId/invoice/:invoiceId/stage/:stageId/bank/:bankId/payment-proof',
  )
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @ApiParam({
    name: 'stageId',
    type: Number,
  })
  @ApiParam({
    name: 'bankId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async uploadTransferReceipt(
    @Param() requestParam: ProjectInvoiceStageBankId,
    @Body() uploadTransferReceiptDto: UploadTransferReceiptDto,
  ) {
    return this.commandBus.execute(
      new UploadTransferReceiptCommand({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        stageId: requestParam.stageId,
        bankId: requestParam.bankId,
        ...uploadTransferReceiptDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post(':projectId/member')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async inviteMember(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
    @Body() inviteMemberDto: InviteMemberDto,
  ) {
    await this.commandBus.execute(
      new InviteMemberCommand({
        userId: userRequestParam.user.userId,
        projectId: requestParam.projectId,
        ...inviteMemberDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Delete(':projectId/member/:memberId')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'memberId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.DeletedWithNoContent)
  async removeMember(@Param() requestParam: ProjectMemberId) {
    await this.commandBus.execute(
      new RemoveMemberCommand({
        projectId: requestParam.projectId,
        memberId: requestParam.memberId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/member/:memberId')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'memberId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async updateMemberAccess(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectMemberId,
    @Body() updateMemberAccessDto: UpdateMemberAccessDto,
  ) {
    await this.commandBus.execute(
      new UpdateMemberAccessCommand({
        userId: userRequestParam.user.userId,
        projectId: requestParam.projectId,
        memberId: requestParam.memberId,
        ...updateMemberAccessDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post(':projectId/job/:jobId/progress')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'jobId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async updateProgress(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectJobId,
    @Body() updateProgressDto: UpdateProgressDto,
  ) {
    await this.commandBus.execute(
      new UpdateProgressCommand({
        projectId: requestParam.projectId,
        jobId: requestParam.jobId,
        userId: userRequestParam.user.userId,
        name: userRequestParam.user.name,
        username: userRequestParam.user.username,
        ...updateProgressDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/job/:jobId/progress/:messageId/approve')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'jobId',
    type: Number,
  })
  @ApiParam({
    name: 'messageId',
    type: String,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async approveUpdateProgress(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectJobMessageId) {
    await this.commandBus.execute(
      new ApproveUpdateProgressCommand({
        projectId: requestParam.projectId,
        jobId: requestParam.jobId,
        messageId: requestParam.messageId,
        userId: userRequestParam.user.userId,
        name: userRequestParam.user.name,
        username: userRequestParam.user.username,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/job/:jobId/progress/:messageId/reject')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'jobId',
    type: Number,
  })
  @ApiParam({
    name: 'messageId',
    type: String,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async rejectUpdateProgress(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectJobMessageId) {
    await this.commandBus.execute(
      new RejectUpdateProgressCommand({
        projectId: requestParam.projectId,
        jobId: requestParam.jobId,
        messageId: requestParam.messageId,
        userId: userRequestParam.user.userId,
        name: userRequestParam.user.name,
        username: userRequestParam.user.username,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Delete(':projectId/job/:jobId/progress/:messageId')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'jobId',
    type: Number,
  })
  @ApiParam({
    name: 'messageId',
    type: String,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.DeletedWithNoContent)
  async cancelUpdateProgress(@Param() requestParam: ProjectJobMessageId) {
    await this.commandBus.execute(
      new CancelUpdateProgressCommand({
        projectId: requestParam.projectId,
        jobId: requestParam.jobId,
        messageId: requestParam.messageId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'jobId',
    type: Number,
  })
  @ApiParam({
    name: 'messageId',
    type: String,
  })
  @Get(':projectId/job/:jobId/progress/:messageId')
  async getUpdateProgressStatus(@Param() requestParam: ProjectJobMessageId) {
    return this.queryBus.execute(
      new GetUpdateProgressStatusQuery({
        projectId: requestParam.projectId,
        jobId: requestParam.jobId,
        messageId: requestParam.messageId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post(':projectId/invoice/:invoiceId/rating')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async ratingInvoice(
    @Param() requestParam: ProjectInvoiceId,
    @Body() ratingInvoiceDto: RatingInvoiceDto,
  ) {
    await this.commandBus.execute(
      new RatingInvoiceCommand({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        ...ratingInvoiceDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/invoice/:invoiceId/rating')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async updateRatingInvoice(
    @Param() requestParam: ProjectInvoiceId,
    @Body() ratingInvoiceDto: RatingInvoiceDto,
  ) {
    await this.commandBus.execute(
      new RatingInvoiceCommand({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        ...ratingInvoiceDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post(':projectId/rating')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async ratingProject(
    @Param() requestParam: ProjectId,
    @Body() ratingProjectDto: RatingProjectDto,
  ) {
    await this.commandBus.execute(
      new RatingProjectCommand({
        projectId: requestParam.projectId,
        ...ratingProjectDto,
        isComplete: false,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/rating')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async updateRatingProject(
    @Param() requestParam: ProjectId,
    @Body() ratingProjectDto: RatingProjectDto,
  ) {
    await this.commandBus.execute(
      new RatingProjectCommand({
        projectId: requestParam.projectId,
        ...ratingProjectDto,
        isComplete: false,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/complete-retention')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async completeRetention(
    @Param() requestParam: ProjectId,
    @Body() ratingProjectDto: RatingProjectDto,
  ) {
    await this.commandBus.execute(
      new RatingProjectCommand({
        projectId: requestParam.projectId,
        ...ratingProjectDto,
        isComplete: true,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/stop')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async stopProject(
    @Param() requestParam: ProjectId,
    @Body() stopProjectDto: StopProjectDto,
  ) {
    await this.commandBus.execute(
      new StopProjectCommand({
        projectId: requestParam.projectId,
        ...stopProjectDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get(':projectId/history')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  async getHistory(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
  ) {
    return this.queryBus.execute(
      new GetHistoryQuery({
        userId: userRequestParam.user.userId,
        projectId: requestParam.projectId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Get(':projectId/balance')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  async getDepositBalance(@Param() requestParam: ProjectId) {
    return this.queryBus.execute(
      new GetDepositBalanceQuery({
        projectId: requestParam.projectId,
      }),
    );
  }

  //Payment Request
  @ApiBearerAuth('access-token')
  @Post(':projectId/deposit')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.OKWithNoContent)
  async withdrawDeposit(
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
    @Body() withdrawDepositDto: WithdrawDepositDto,
  ) {
    await this.commandBus.execute(
      new WithdrawDepositCommand({
        userId: userRequestParam.user.userId,
        projectId: requestParam.projectId,
        ...withdrawDepositDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Put(':projectId/job')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.UpdatedWithNoContent)
  async submitAdditionalQuotation(
    @Body() submitAdditionalQuotationDto: SubmitAdditionalQuotationDto,
    @Request() userRequestParam: UserRequestParam,
    @Param() requestParam: ProjectId,
  ) {
    await this.commandBus.execute(
      new SubmitAdditionalQuotationCommand({
        projectId: requestParam.projectId,
        userId: userRequestParam.user.userId,
        ...submitAdditionalQuotationDto,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Delete(':projectId/invoice/:invoiceId/stage/:stageId')
  @ApiParam({
    name: 'projectId',
    type: Number,
  })
  @ApiParam({
    name: 'invoiceId',
    type: Number,
  })
  @ApiParam({
    name: 'stageId',
    type: Number,
  })
  @HttpCode(204)
  @SuccessResponseMessage(SuccessResponseType.DeletedWithNoContent)
  async deletePaymentStage(@Param() requestParam: ProjectInvoiceStageId) {
    await this.commandBus.execute(
      new DeletePaymentStageCommand({
        projectId: requestParam.projectId,
        invoiceId: requestParam.invoiceId,
        stageId: requestParam.stageId,
      }),
    );
  }

  @ApiBearerAuth('access-token')
  @Post('test/find-or-create-owner')
  async testFindOrCreateOwner(
    @Body() testFindOrCreateOwnerDto: TestFindOrCreateOwnerDto,
  ) {
    return await this.commandBus.execute(
      new TestFindOrCreateOwnerCommand({
        ...testFindOrCreateOwnerDto,
      }),
    );
  }
}
