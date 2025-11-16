import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform } from 'class-transformer';

export class DepositBalanceDto extends AbstractDto {
  @Transform(({ obj }) => {
    return Number.parseFloat(obj.depositBalanceAfterPPN);
  })
  @Expose({ name: 'depositBalanceAfterPPNDecimal' })
  depositBalanceAfterPPN: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.completedAmountAfterPPN);
  })
  @Expose({ name: 'completedAmountAfterPPNDecimal' })
  completedAmountAfterPPN: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.maxAmountAfterPPN);
  })
  @Expose({ name: 'maxAmountAfterPPNDecimal' })
  maxAmountAfterPPN: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.ppnPercentage);
  })
  @Expose({ name: 'ppnPercentageDecimal' })
  ppnPercentage: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.pphPercentage);
  })
  @Expose({ name: 'pphPercentageDecimal' })
  pphPercentage: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.feePercentage);
  })
  @Expose({ name: 'feePercentageDecimal' })
  feePercentage: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.retentionPercentage);
  })
  @Expose({ name: 'retentionPercentageDecimal' })
  retentionPercentage: number;
}
