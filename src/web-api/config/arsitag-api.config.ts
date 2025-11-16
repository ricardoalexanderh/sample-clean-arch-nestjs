import { registerAs } from '@nestjs/config';

export default registerAs('arsitagApi', () => ({
  loginApiUrl: process.env.ARSITAG_LOGIN_API_URL || '',
  registerApiUrl: process.env.ARSITAG_REGISTER_API_URL || '',
  feeApiUrl: process.env.ARSITAG_FEE_API_URL || '',
  changePasswordApiUrl: process.env.ARSITAG_CHANGE_PASSWORD_API_URL || '',
  sendOtpApiUrl: process.env.ARSITAG_SEND_OTP_API_URL || '',
  verifyOtpApiUrl: process.env.ARSITAG_VERIFY_OTP_API_URL || '',
}));
