import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';
import { ChatService } from '@Application/common/interfaces/chat.service';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { catchError, lastValueFrom, map } from 'rxjs';

@Injectable()
export class QiscusChatService implements ChatService {
  constructor(
    private readonly mapperService: MapperService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async upsertUser(userId: number, name: string) {
    const headersRequest = {
      'Content-Type': 'application/json',
      'QISCUS-SDK-APP-ID': this.configService.get<string>('qiscusApi.appId'),
      'QISCUS-SDK-SECRET': this.configService.get<string>('qiscusApi.secret'),
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('qiscusApi.loginApiUrl'),
        {
          user_id: userId.toString(),
          password: this.configService.get<string>(
            'qiscusApi.defaultUserPassword',
          ),
          username: name,
        },
        { headers: headersRequest },
      )
      .pipe(
        map((res) => {
          return { data: res.data, status: res.status };
        }),
      )
      .pipe(
        catchError(() => {
          //TODO: Get from i18n
          throw new InternalServerException({
            errorMessage: 'Qiscus Login Error',
          });
        }),
      );

    const response = await lastValueFrom(result);
    if (
      !response ||
      response.status !== 200 ||
      !response.data ||
      response.data.status !== 200
    ) {
      //TODO: Get from i18n
      throw new InternalServerException({
        errorMessage: 'Qiscus Login Error',
      });
    }
  }

  async createGroupRoom(
    roomName: string,
    creatorUserId: number,
    participantUserIds: number[],
  ): Promise<number> {
    const headersRequest = {
      'Content-Type': 'application/json',
      'QISCUS-SDK-APP-ID': this.configService.get<string>('qiscusApi.appId'),
      'QISCUS-SDK-SECRET': this.configService.get<string>('qiscusApi.secret'),
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('qiscusApi.createRoomApiUrl'),
        {
          room_name: roomName,
          creator: creatorUserId.toString(),
          participants: participantUserIds.map((value) => value.toString()),
        },
        { headers: headersRequest },
      )
      .pipe(
        map((res) => {
          return { data: res.data, status: res.status };
        }),
      )
      .pipe(
        catchError(() => {
          //TODO: Get from i18n
          throw new InternalServerException({
            errorMessage: 'Qiscus Create Room Error',
          });
        }),
      );

    const response = await lastValueFrom(result);
    if (
      response &&
      response.status === 200 &&
      response.data &&
      response.data.status === 200
    ) {
      return parseInt(response.data.results.room.room_id);
    } else {
      //TODO: Get from i18n
      throw new InternalServerException({
        errorMessage: 'Qiscus Create Room Error',
      });
    }
  }

  async addRoomParticipants(
    roomId: number,
    participantUserIds: number[],
  ): Promise<void> {
    const headersRequest = {
      'Content-Type': 'application/json',
      'QISCUS-SDK-APP-ID': this.configService.get<string>('qiscusApi.appId'),
      'QISCUS-SDK-SECRET': this.configService.get<string>('qiscusApi.secret'),
    };
    const result = this.httpService
      .post(
        this.configService.get<string>('qiscusApi.addRoomParticipantsApiUrl'),
        {
          room_id: roomId.toString(),
          user_ids: participantUserIds.map((value) => value.toString()),
        },
        { headers: headersRequest },
      )
      .pipe(
        map((res) => {
          return { data: res.data, status: res.status };
        }),
      )
      .pipe(
        catchError(() => {
          //TODO: Get from i18n
          throw new InternalServerException({
            errorMessage: 'Qiscus Add Room Participants Error',
          });
        }),
      );

    const response = await lastValueFrom(result);
    if (
      !response ||
      response.status !== 200 ||
      !response.data ||
      response.data.status !== 200
    ) {
      //TODO: Get from i18n
      throw new InternalServerException({
        errorMessage: 'Qiscus Add Room Participants Error',
      });
    }
  }
}
