import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  GetObjectCommand,
  GetObjectCommandInput,
  PutObjectCommand,
  PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import * as moment from 'moment';
import { InternalServerException } from '@Application/common/exceptions/internal-server.exception';

@Injectable()
export class AwsS3FileStorageService implements FileStorageService {
  constructor(private readonly configService: ConfigService) {}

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

    const client = new S3Client({
      region: this.configService.get<string>('awsS3.region'),
      apiVersion: this.configService.get<string>('awsS3.version'),
      credentials: {
        accessKeyId: this.configService.get<string>('awsS3.accessId'),
        secretAccessKey: this.configService.get<string>('awsS3.secretKey'),
      },
    });

    const params: PutObjectCommandInput = {
      Bucket: this.configService.get<string>('awsS3.bucket'),
      Key: key,
      Body: Buffer.from(base64File, 'base64'),
      ContentEncoding: 'base64',
      ContentType: contentType,
    };

    const command = new PutObjectCommand(params);
    const data = await client.send(command);

    if (data.$metadata.httpStatusCode !== 200) {
      //TODO: Use i18n
      throw new InternalServerException({
        errorMessage: 'AWS S3 Put Object Error',
      });
    }

    return Promise.resolve(key);
  }

  async getFile(key: string): Promise<{ contentType: string; file: Buffer }> {
    const client = new S3Client({
      region: this.configService.get<string>('awsS3.region'),
      apiVersion: this.configService.get<string>('awsS3.version'),
      credentials: {
        accessKeyId: this.configService.get<string>('awsS3.accessId'),
        secretAccessKey: this.configService.get<string>('awsS3.secretKey'),
      },
    });

    const params: GetObjectCommandInput = {
      Bucket: this.configService.get<string>('awsS3.bucket'),
      Key: key,
    };

    const command = new GetObjectCommand(params);
    const data = await client.send(command);
    if (data.$metadata.httpStatusCode === 200) {
      const contentType = data.ContentType;
      const fileByteArray = await data.Body.transformToByteArray();
      const buffer = Buffer.from(fileByteArray);
      return Promise.resolve({
        contentType: contentType,
        file: buffer,
      });
    } else {
      //TODO: Use i18n
      throw new InternalServerException({
        errorMessage: 'AWS S3 Get Object Error',
      });
    }
  }
}
