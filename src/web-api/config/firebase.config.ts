import { registerAs } from '@nestjs/config';

export default registerAs('firebase', () => ({
  credentialJson: process.env.FIREBASE_CREDENTIAL_JSON || '',
  active:
    (process.env.FIREBASE_ACTIVE && process.env.FIREBASE_ACTIVE == 'true') ||
    false,
}));
