import { registerAs } from '@nestjs/config';

export default registerAs('verihubsApi', () => ({
  sendOtpApiUrl: process.env.VERIHUBS_SEND_OTP_API_URL || '',
  verifyOtpApiUrl: process.env.VERIHUBS_VERIFY_OTP_API_URL || '',
  appId: process.env.VERIHUBS_APP_ID || '',
  apiKey: process.env.VERIHUBS_API_KEY || '',
}));
