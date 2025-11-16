import {
  ICommandHandler,
  CommandHandler,
  CommandBus,
  EventPublisher,
} from '@nestjs/cqrs';
import { CreateHOUserCommand } from '@Application/user/commands/impl/create-ho-user.command';
import { RegisterHOInteractorCommand } from '@Application/user/commands/impl/register-ho-interactor.command';
import { UserProfileDto } from '@Application/user/dtos/outputs/user-profile.dto';
import { RegisterHOApiCommand } from '@Application/user/commands/impl/register-ho-api.command';
import { RegisterApiResponseDto } from '@Application/user/dtos/outputs/register-api-response.dto';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { omit } from 'lodash';
import { User } from '@Domain/models/user/user.model';
import { JwtService } from '@Application/common/interfaces/jwt.service';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UpdateUserCommand } from '../impl/update-user.command';
import { getAlternativePhoneFormat } from '@Application/common/utils/phone-number.util';

@CommandHandler(RegisterHOInteractorCommand)
export class RegisterHOInteractorHandler
  implements ICommandHandler<RegisterHOInteractorCommand> {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly mapperService: MapperService,
    private readonly jwtService: JwtService,
    private readonly publisher: EventPublisher,
    private readonly prismaRepository: PrismaRepository,
  ) { }

  async execute(command: RegisterHOInteractorCommand) {
    const param = command.registerHOInteractorCommandParameter;

    const registerApiResponseDto: RegisterApiResponseDto =
      await this.commandBus.execute(new RegisterHOApiCommand(param));

    const alternativePhone = getAlternativePhoneFormat(registerApiResponseDto.mobilePhone);

    const user = await this.prismaRepository.userEntity.findFirst({
      where: {
        OR: [
          {
            AND: [
              { email: { not: '' } },
              { email: registerApiResponseDto.email },
            ],
          },
          {
            AND: [
              { mobilePhone: { not: '' } },
              { mobilePhone: registerApiResponseDto.mobilePhone },
            ],
          },
          {
            AND: [
              { mobilePhone: { not: '' } },
              { mobilePhone: alternativePhone },
            ],
          },
        ],
        isActive: true,
      },
    });

    if (user) {
      return this.commandBus
        .execute(
          new UpdateUserCommand(user.id, {
            arsitagUserId: registerApiResponseDto.arsitagUserId,
            arsitagProfileId: registerApiResponseDto.arsitagProfileId,
            email: registerApiResponseDto.email,
            mobilePhone: registerApiResponseDto.mobilePhone,
            name: registerApiResponseDto.name,
            profileType: +registerApiResponseDto.profileType,
          }),
        )
        .then(async (userEntity) => {
          const existingToken =
            await this.prismaRepository.userFcmTokenEntity.findFirst({
              where: {
                userId: userEntity.id,
                isActive: true,
                deviceType: param.deviceType,
                fcmToken: param.fcmToken,
              },
            });

          if (!existingToken) {
            await this.prismaRepository.userFcmTokenEntity.create({
              data: {
                deviceType: param.deviceType,
                fcmToken: param.fcmToken,
                userId: userEntity.id,
              },
            });
          }

          const userProfileDto = this.mapperService.map<UserProfileDto, any>(
            UserProfileDto,
            userEntity,
          );
          userProfileDto.token = this.jwtService.generateToken(
            userProfileDto.userId,
            userProfileDto.profile.mobilePhone,
            userProfileDto.profile.name,
          );

          const UserModel = this.publisher.mergeClassContext(User);
          const userModel = new UserModel(userEntity);
          userModel.onHORegistered();
          userModel.commit();

          return omit(userProfileDto, ['bankAccounts', 'isProFirstLogin']);
        });
    } else {
      //TODO: Can be simplify? Just because of profileType?
      return this.commandBus
        .execute(
          new CreateHOUserCommand({
            arsitagUserId: registerApiResponseDto.arsitagUserId,
            arsitagProfileId: registerApiResponseDto.arsitagProfileId,
            email: registerApiResponseDto.email,
            mobilePhone: registerApiResponseDto.mobilePhone,
            name: registerApiResponseDto.name,
          }),
        )
        .then(async (userEntity) => {
          const existingToken =
            await this.prismaRepository.userFcmTokenEntity.findFirst({
              where: {
                userId: userEntity.id,
                isActive: true,
                deviceType: param.deviceType,
                fcmToken: param.fcmToken,
              },
            });

          if (!existingToken) {
            await this.prismaRepository.userFcmTokenEntity.create({
              data: {
                deviceType: param.deviceType,
                fcmToken: param.fcmToken,
                userId: userEntity.id,
              },
            });
          }

          const userProfileDto = this.mapperService.map<UserProfileDto, any>(
            UserProfileDto,
            userEntity,
          );
          userProfileDto.token = this.jwtService.generateToken(
            userProfileDto.userId,
            userProfileDto.profile.mobilePhone,
            userProfileDto.profile.name,
          );

          const UserModel = this.publisher.mergeClassContext(User);
          const userModel = new UserModel(userEntity);
          userModel.onHORegistered();
          userModel.commit();

          return omit(userProfileDto, ['bankAccounts', 'isProFirstLogin']);
        });
    }
  }
}
