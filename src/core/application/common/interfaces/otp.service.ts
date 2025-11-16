export abstract class OtpService {
  abstract sendOtp(mobilePhone: string, name: string): Promise<void>;
  abstract validateOtp(mobilePhone: string, otp: string): Promise<void>;
}
