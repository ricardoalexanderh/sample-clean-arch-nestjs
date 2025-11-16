import { registerAs } from '@nestjs/config';

export default registerAs('xenditApi', () => ({
  secret: process.env.XENDIT_SECRET || '',
  callbackVerificationToken:
    process.env.XENDIT_CALLBACK_VERIFICATION_TOKEN || '',
}));
