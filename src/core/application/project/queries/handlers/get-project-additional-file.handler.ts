import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { StreamableFile } from '@nestjs/common';
import { GetProjectAdditionalFileQuery } from '@Application/project/queries/impl/get-project-additional-file.query';

@QueryHandler(GetProjectAdditionalFileQuery)
export class GetProjectAdditionalFileHandler
  implements IQueryHandler<GetProjectAdditionalFileQuery>
{
  constructor(
    private readonly fileStorageService: FileStorageService,
    private readonly prismaRepository: PrismaRepository,
  ) {}

  async execute(query: GetProjectAdditionalFileQuery) {
    const { documentId } = query.getProjectAdditionalFileQueryParameter;
    const projectFile =
      await this.prismaRepository.additionalProjectFileEntity.findUniqueOrThrow({
        where: {
          id: documentId,
        },
      });
    const fileResults = await this.fileStorageService.getFile(
      projectFile.fileUri,
    );
    return fileResults.file;
  }
}
