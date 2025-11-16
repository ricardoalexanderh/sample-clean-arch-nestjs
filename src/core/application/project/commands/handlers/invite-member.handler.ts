import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { InviteMemberCommand } from '@Application/project/commands/impl/invite-member.command';
import { Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { ChatService } from '@Application/common/interfaces/chat.service';
import { MemberAlreadyExistsException } from '@Application/common/exceptions/member-already-exists.exception';
import { Project } from '@Domain/models/project/project.model';
import { getAlternativePhoneFormat } from '@Application/common/utils/phone-number.util';

@CommandHandler(InviteMemberCommand)
export class InviteMemberHandler
  implements ICommandHandler<InviteMemberCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
    private readonly chatService: ChatService,
  ) { }

  async execute(command: InviteMemberCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { userId, projectId, email, mobilePhone, approvalAccess } =
          command.inviteMemberCommandParameter;

        const inviter = await tx.userEntity.findFirstOrThrow({
          where: {
            id: userId,
            isActive: true,
          },
        });

        const alternativePhone = getAlternativePhoneFormat(mobilePhone);

        const existingMember = await tx.memberEntity.findFirst({
          where: {
            AND: [
              {
                OR: [
                  {
                    user: {
                      AND: [
                        { mobilePhone: { not: '' } },
                        { mobilePhone },
                        { isActive: true },
                      ],
                    },
                  },
                  {
                    user: {
                      AND: [
                        { mobilePhone: { not: '' } },
                        { mobilePhone: alternativePhone },
                        { isActive: true },
                      ],
                    },
                  },
                  {
                    user: {
                      AND: [
                        { email: { not: '' } },
                        { email },
                        { isActive: true },
                      ],
                    },
                  },
                ],
              },
              { projectId },
              { isActive: true },
              { user: { profileType: inviter.profileType, isActive: true } },
            ],
          },
        });

        if (existingMember) {
          throw new MemberAlreadyExistsException();
        }

        let user = await tx.userEntity.findFirst({
          where: {
            OR: [
              { AND: [{ email: { not: '' } }, { email }] },
              { AND: [{ mobilePhone: { not: '' } }, { mobilePhone }] },
              { AND: [{ mobilePhone: { not: '' } }, { mobilePhone: alternativePhone }] },
            ],
            isActive: true,
          },
        });

        if (!user) {
          /*const projectEntity = await tx.projectEntity.findUnique({
            where: {
              id: projectId,
            },
          });*/

          /*const currentUser = await tx.userEntity.findUnique({
            where: {
              id: projectEntity.ownerId,
            },
          });*/

          user = await tx.userEntity.create({
            data: {
              email,
              mobilePhone: mobilePhone,
              name: email ? email : mobilePhone, //currentUser.name + Math.random().toString(),
              profileType: inviter.profileType, //ProfileType.HomeOwner,
            },
          });
        }

        await this.chatService.upsertUser(user.id, user.name);

        const jobs = await tx.jobEntity.findMany({
          where: {
            projectId,
          },
        });

        for (const job of jobs) {
          await this.chatService.addRoomParticipants(job.chatRoomId, [user.id]);
        }

        const member: Prisma.MemberEntityCreateInput = {
          project: {
            connect: {
              id: projectId,
            },
          },
          user: {
            connect: {
              id: user.id,
            },
          },
          isApprove: true,
          approvalAccess: approvalAccess,
        };

        const memberEntity = await tx.memberEntity.create({
          data: member,
          include: {
            user: true,
          },
        });

        const projectEntity = await tx.projectEntity.findUnique({
          where: {
            id: projectId,
          },
        });

        const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onMemberInvited(memberEntity, inviter.name);
        projectModel.commit();
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}
