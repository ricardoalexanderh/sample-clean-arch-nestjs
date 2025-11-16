import { Expose, Transform, Type } from 'class-transformer';

class Step {
  constructor(text: string) {
    this.text = text;
  }

  @Expose()
  text: string;
}

export class HowToPay {
  @Expose({ name: 'channelName' })
  label: string;

  @Type(() => Step)
  @Expose({ name: 'steps' })
  @Transform(({ obj }) => {
    return 'vaPaymentSteps' in obj && obj.vaPaymentSteps
      ? obj.vaPaymentSteps.map((data) => {
          return new Step(data.steps);
        })
      : 'transferPaymentSteps' in obj && obj.transferPaymentSteps
      ? obj.transferPaymentSteps.map((data) => {
          return new Step(data.steps);
        })
      : [];
  })
  steps: Step[];
}
