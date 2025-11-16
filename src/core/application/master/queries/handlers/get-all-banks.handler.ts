import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetAllBanksQuery } from '@Application/master/queries/impl/get-all-banks.query';
import { BankDto } from '@Application/master/dtos/outputs/bank.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { BankEntity } from '@prisma/client';

@QueryHandler(GetAllBanksQuery)
export class GetAllBanksHandler implements IQueryHandler<GetAllBanksQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetAllBanksQuery) {
    const { skip, take } = query.getAllBanksQueryParameter;
    return this.mapperService.mapArray<BankDto, BankEntity>(
      BankDto,
      await this.prismaRepository.bankEntity.findMany({
        skip: skip,
        take: take,
        where: {
          isActive: true,
        },
        include: {
          vaBank: {
            where: {
              isActive: true,
            },
          },
          transferAccount: {
            where: {
              isActive: true,
            },
          },
        },
      }),
    );
  }
}
