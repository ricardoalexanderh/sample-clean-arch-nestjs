import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { WithdrawDepositDto } from '@Application/project/dtos/inputs/withdraw-deposit.dto';

type WithdrawDepositCommandParameter = ProjectId & WithdrawDepositDto & UserId;

export class WithdrawDepositCommand extends BaseCommand {
  constructor(
    readonly withdrawDepositCommandParameter: WithdrawDepositCommandParameter,
  ) {
    super();
  }
}
