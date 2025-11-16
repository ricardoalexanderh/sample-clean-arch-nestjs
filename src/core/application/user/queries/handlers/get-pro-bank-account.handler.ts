import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetProBankAccountQuery } from '@Application/user/queries/impl/get-pro-bank-account.query';
import { ProBankAccountDto } from '@Application/user/dtos/outputs/pro-bank-account.dto';

@QueryHandler(GetProBankAccountQuery)
export class GetProBankAccountHandler
  implements IQueryHandler<GetProBankAccountQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetProBankAccountQuery) {
    const { userId } = query.getProBankAccountQueryParameter;
    return this.mapperService.mapArray<ProBankAccountDto, any>(
      ProBankAccountDto,
      await this.prismaRepository.bankAccountEntity.findMany({
        where: {
          userId,
          isActive: true,
        },
        include: {
          bank: true,
        },
      }),
    );
  }
}
