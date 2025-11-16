export abstract class ChatService {
  abstract upsertUser(userId: number, name: string): Promise<void>;
  abstract createGroupRoom(
    roomName: string,
    creatorUserId: number,
    participantUserIds: number[],
  ): Promise<number>;
  abstract addRoomParticipants(
    roomId: number,
    participantUserIds: number[],
  ): Promise<void>;
}
