export abstract class FileStorageService {
  abstract saveFile(
    id: number,
    fileName: string,
    base64File: string,
  ): Promise<string>;

  abstract getFile(key: string): Promise<{ contentType: string; file: Buffer }>;
}
