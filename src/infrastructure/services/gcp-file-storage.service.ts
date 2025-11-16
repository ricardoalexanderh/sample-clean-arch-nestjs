import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Storage } from '@google-cloud/storage';
import * as moment from 'moment';
import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';

@Injectable()
export class GcpFileStorageService implements FileStorageService {
  private storage: Storage;
  private bucket: string;

  constructor(private readonly configService: ConfigService) {
    // Initialize GCS client
    this.storage = new Storage({
      projectId: this.configService.get<string>('gcp.projectId'),
      keyFilename: this.configService.get<string>('gcp.keyFilename'), // Path to service account key file
    });
    
    this.bucket = this.configService.get<string>('gcp.storageBucket');
  }

  contentTypeDecider(filename: string): string {
    if (filename.indexOf('.pdf') >= 0) {
      return 'application/pdf';
    } else if (filename.indexOf('.xls') >= 0) {
      return 'application/vnd.ms-excel';
    } else if (filename.indexOf('.xlsx') >= 0) {
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    } else if (filename.indexOf('.jpeg') >= 0) {
      return 'image/jpeg';
    } else if (filename.indexOf('.jpg') >= 0) {
      return 'image/jpeg';
    } else {
      return 'image/png';
    }
  }

  async saveFile(
    id: number,
    fileName: string,
    base64File: string,
  ): Promise<string> {
    const contentType = this.contentTypeDecider(fileName);
    const key = `${moment().format('YYYYMMDD')}_${id}_${Math.floor(
      100 + Math.random() * 900,
    )}_${fileName}`;

    const bucketObj = this.storage.bucket(this.bucket);
    const file = bucketObj.file(key);
    
    const fileBuffer = Buffer.from(base64File, 'base64');
    
    try {
      await file.save(fileBuffer, {
        contentType: contentType,
        metadata: {
          contentEncoding: 'base64'
        }
      });
      
      return Promise.resolve(key);
    } catch (error) {
      throw new InternalServerException({
        errorMessage: 'Google Cloud Storage Upload Error',
      });
    }
  }

  async getFile(key: string): Promise<{ contentType: string; file: Buffer }> {
    const bucketObj = this.storage.bucket(this.bucket);
    const file = bucketObj.file(key);
    
    try {
      const [fileContent] = await file.download();
      const [metadata] = await file.getMetadata();
      
      return Promise.resolve({
        contentType: metadata.contentType,
        file: fileContent,
      });
    } catch (error) {
      throw new InternalServerException({
        errorMessage: 'Google Cloud Storage Download Error',
      });
    }
  }
}