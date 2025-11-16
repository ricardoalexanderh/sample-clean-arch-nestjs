import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { GetProjectFileQuery } from '@Application/project/queries/impl/get-project-file.query';
import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';
import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';

@QueryHandler(GetProjectFileQuery)
export class GetProjectFileHandler
  implements IQueryHandler<GetProjectFileQuery> {
  constructor(
    private readonly fileStorageService: FileStorageService,
    private readonly prismaRepository: PrismaRepository,
  ) { }

  async execute(query: GetProjectFileQuery): Promise<Buffer> {
    const { documentId } = query.getProjectFileQueryParameter;
    const projectFile =
      await this.prismaRepository.projectFileEntity.findUniqueOrThrow({
        where: {
          id: documentId,
        },
      });

    if (projectFile.fileUri && projectFile.fileUri.includes('https://firebasestorage.googleapis.com')) {
      return await this.downloadFile(projectFile.fileUri);
    } else {
      const fileResults = await this.fileStorageService.getFile(
        projectFile.fileUri,
      );
      return fileResults.file;
    }
  }

  private downloadFile(url: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      const protocol = parsedUrl.protocol === 'https:' ? https : http;

      protocol.get(url, (response) => {
        // Handle HTTP error codes
        if (response.statusCode < 200 || response.statusCode >= 300) {
          if (response.statusCode === 301 || response.statusCode === 302 && response.headers.location) {
            // Handle redirects
            return resolve(this.downloadFile(response.headers.location));
          }
          throw new InternalServerException({
            errorMessage: 'Error Downloading File',
          });
        }

        // Use a more explicit approach for collecting data
        const data: Uint8Array[] = [];

        response.on('data', (chunk: Uint8Array) => {
          data.push(chunk);
        });

        response.on('end', () => {
          try {
            const buffer = Buffer.concat(data);
            resolve(buffer);
          } catch (error) {
            throw new InternalServerException({
              errorMessage: 'Error Downloading File',
            });
          }
        });
      }).on('error', (err) => {
        throw new InternalServerException({
          errorMessage: 'Error Downloading File',
        });
      });
    });
  }
}