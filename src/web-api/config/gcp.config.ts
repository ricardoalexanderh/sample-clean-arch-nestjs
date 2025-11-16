import { registerAs } from '@nestjs/config';

export default registerAs('gcp', () => ({
  projectId: process.env.GCP_PROJECT_ID || '',
  storageBucket: process.env.GCP_STORAGE_BUCKET || '',
  keyFilename: process.env.GCP_KEY_FILENAME || '',
}));
