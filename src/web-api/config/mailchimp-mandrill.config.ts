import { registerAs } from '@nestjs/config';

export default registerAs('mailchimp-mandrill', () => ({
  fromEmail: process.env.MAILCHIMP_MANDRILL_FROM_EMAIL || '',
  fromName: process.env.MAILCHIMP_MANDRILL_FROM_NAME || '',
  apiKey: process.env.MAILCHIMP_MANDRILL_API_KEY || '',
  active:
    (process.env.MAILCHIMP_MANDRILL_ACTIVE && process.env.MAILCHIMP_MANDRILL_ACTIVE == 'true') ||
    false,
}));
