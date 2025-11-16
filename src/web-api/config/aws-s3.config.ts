import { registerAs } from '@nestjs/config';

export default registerAs('awsS3', () => ({
  region: process.env.AWS_S3_REGION || '',
  bucket: process.env.AWS_S3_BUCKET || '',
  version: process.env.AWS_S3_VERSION || '',
  secretKey: process.env.AWS_S3_SECRET_KEY || '',
  accessId: process.env.AWS_S3_ACCESS_ID || '',
}));
