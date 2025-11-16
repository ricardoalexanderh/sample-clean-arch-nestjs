import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetAllVABanksQuery } from '@Application/payment/queries/impl/get-all-va-banks.query';
import { VABankDto } from '@Application/payment/dtos/outputs/va-bank.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { VaBankEntity } from '@prisma/client';

@QueryHandler(GetAllVABanksQuery)
export class GetAllVABanksHandler implements IQueryHandler<GetAllVABanksQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetAllVABanksQuery) {
    const { skip, take } = query.getAllVABanksQueryParameter;
    return this.mapperService.mapArray<VABankDto, VaBankEntity>(
      VABankDto,
      await this.prismaRepository.vaBankEntity.findMany({
        skip: skip,
        take: take,
        where: {
          isActive: true,
        },
      }),
    );
  }
}
