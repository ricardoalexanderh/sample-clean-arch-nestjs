import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.APP_PORT || process.env.PORT, 10) || 3000,
  name: process.env.APP_NAME || 'API',
  description: process.env.APP_DESCRIPTION || 'API Project',
  version: process.env.APP_VERSION || '1.0',
  tag: process.env.APP_TAG || 'apiproject',
  dbTimeout: parseInt(process.env.DB_TIMEOUT) || 60000,
  dbMaxWaitTime: parseInt(process.env.DB_MAX_WAIT_TIME) || 10000,
  iosAppVersion: process.env.IOS_APP_VERSION || '1.0.0',
  androidAppVersion: process.env.ANDROID_APP_VERSION || '1.0.0',
  iosMajorUpdate: process.env.IOS_MAJOR_UPDATE === 'true',
  androidMajorUpdate: process.env.ANDROID_MAJOR_UPDATE === 'true',
}));
