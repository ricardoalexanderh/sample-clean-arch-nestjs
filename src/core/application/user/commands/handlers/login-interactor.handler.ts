import {
  ICommandHandler,
  CommandHandler,
  CommandBus,
  EventPublisher,
  EventBus,
} from '@nestjs/cqrs';
import { CreateHOUserCommand } from '@Application/user/commands/impl/create-ho-user.command';
import { CreateProUserCommand } from '@Application/user/commands/impl/create-pro-user.command';
import { LoginInteractorCommand } from '@Application/user/commands/impl/login-interactor.command';
import { UserProfileDto } from '@Application/user/dtos/outputs/user-profile.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LoginApiCommand } from '@Application/user/commands/impl/login-api.command';
import { LoginApiResponseDto } from '@Application/user/dtos/outputs/login-api-response.dto';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { UpdateUserCommand } from '@Application/user/commands/impl/update-user.command';
import { JwtService } from '@Application/common/interfaces/jwt.service';
import { User } from '@Domain/models/user/user.model';
import { InvalidLoggedInEvent } from '@Application/user/events/impl/invalid-logged-in.event';
import { InvalidLoginException } from '@Application/common/exceptions/invalid-login.exception';
import { getAlternativePhoneFormat } from '@Application/common/utils/phone-number.util';

@CommandHandler(LoginInteractorCommand)
export class LoginInteractorHandler
  implements ICommandHandler<LoginInteractorCommand>
{
  constructor(
    private readonly commandBus: CommandBus,
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
    private readonly jwtService: JwtService,
    private readonly publisher: EventPublisher,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: LoginInteractorCommand) {
    const param = command.loginInteractorCommandParameter;

    const alternativePhone = getAlternativePhoneFormat(param.mobilePhone);

    const userEntity = await this.prismaRepository.userEntity.findFirst({
      where: {
        OR: [
          { mobilePhone: param.mobilePhone },
          { mobilePhone: alternativePhone },
        ],
      },
    });

    if (userEntity && !userEntity.isActive) {
      this.eventBus.publish(new InvalidLoggedInEvent(param.mobilePhone));
      throw new InvalidLoginException();
    }

    const loginApiResponseDto: LoginApiResponseDto =
      await this.commandBus.execute(new LoginApiCommand(param));

    const alternativePhoneFromApi = getAlternativePhoneFormat(loginApiResponseDto.mobilePhone);

    return this.prismaRepository.userEntity
      .findFirst({
        where: {
          OR: [
            {
              arsitagUserId: loginApiResponseDto.arsitagUserId,
            },
            {
              mobilePhone: loginApiResponseDto.mobilePhone,
            },
            {
              mobilePhone: alternativePhoneFromApi,
            },
            {
              email: loginApiResponseDto.email.trim().toLowerCase(),
            },
          ],
          isActive: true,
        },
      })
      .then(async (value) => {
        if (value) {
          value = await this.commandBus.execute(
            new UpdateUserCommand(value.id, {
              arsitagUserId: loginApiResponseDto.arsitagUserId,
              arsitagProfileId: loginApiResponseDto.arsitagProfileId,
              email: loginApiResponseDto.email.trim().toLowerCase(),
              mobilePhone: loginApiResponseDto.mobilePhone,
              name: loginApiResponseDto.name,
              profileType: loginApiResponseDto.profileType,
            }),
          );
        } else {
          if (loginApiResponseDto.profileType === ProfileType.HomeOwner) {
            //TODO: Can be simplify? Just because of profileType
            value = await this.commandBus.execute(
              new CreateHOUserCommand({
                arsitagUserId: loginApiResponseDto.arsitagUserId,
                arsitagProfileId: loginApiResponseDto.arsitagProfileId,
                email: loginApiResponseDto.email.trim().toLowerCase(),
                mobilePhone: loginApiResponseDto.mobilePhone,
                name: loginApiResponseDto.name,
              }),
            );
          } else {
            //TODO: Can be simplify? Just because of profileType
            value = await this.commandBus.execute(
              new CreateProUserCommand({
                arsitagUserId: loginApiResponseDto.arsitagUserId,
                arsitagProfileId: loginApiResponseDto.arsitagProfileId,
                email: loginApiResponseDto.email.trim().toLowerCase(),
                mobilePhone: loginApiResponseDto.mobilePhone,
                name: loginApiResponseDto.name,
              }),
            );
          }
        }

        const existingToken =
          await this.prismaRepository.userFcmTokenEntity.findFirst({
            where: {
              userId: value.id,
              isActive: true,
              deviceType: param.deviceType,
              //fcmToken: param.fcmToken,
            },
          });

        //TODO: Use transaction
        if (existingToken) {
          await this.prismaRepository.userFcmTokenEntity.deleteMany({
            where: {
              userId: value.id,
              deviceType: param.deviceType,
              isActive: true,
            },
          });
        }
        await this.prismaRepository.userFcmTokenEntity.create({
          data: {
            deviceType: param.deviceType,
            fcmToken: param.fcmToken,
            userId: value.id,
          },
        });

        const userEntity =
          await this.prismaRepository.userEntity.findFirstOrThrow({
            where: {
              id: value.id,
              isActive: true,
            },
            include: {
              bankAccount: {
                where: {
                  isActive: true,
                },
                include: {
                  bank: true,
                },
              },
            },
          });

        const UserModel = this.publisher.mergeClassContext(User);
        const userModel = new UserModel(userEntity);
        userModel.onLoggedIn();
        userModel.commit();

        const isMember =
          (await this.prismaRepository.memberEntity.count({
            where: {
              userId: userEntity.id,
              isActive: true,
            },
          })) > 0
            ? true
            : false;

        const userProfileDto = this.mapperService.map<UserProfileDto, any>(
          UserProfileDto,
          userEntity,
        );
        userProfileDto.token = this.jwtService.generateToken(
          userProfileDto.userId,
          userProfileDto.profile.mobilePhone,
          userProfileDto.profile.name,
        );        
        userProfileDto.isProFirstLogin = /*(userEntity.profileType === ProfileType.Professional &&
          userEntity.bankAccount.length === 0 &&
          !isMember);*/
          (userEntity.bankAccount.length > 0 ||
          userEntity.profileType === ProfileType.HomeOwner ||
          isMember)
            ? false
            : true;

        return userProfileDto;
      });
  }
}
