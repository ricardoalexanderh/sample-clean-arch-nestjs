import { registerAs } from '@nestjs/config';

export default registerAs('qiscusApi', () => ({
  loginApiUrl: process.env.QISCUS_LOGIN_API_URL || '',
  createRoomApiUrl: process.env.QISCUS_CREATE_ROOM_API_URL || '',
  addRoomParticipantsApiUrl:
    process.env.QISCUS_ADD_ROOM_PARTICIPANTS_API_URL || '',
  appId: process.env.QISCUS_APP_ID || '',
  secret: process.env.QISCUS_SECRET || '',
  defaultUserPassword: process.env.QISCUS_DEFAULT_USER_PASSWORD || '',
}));
