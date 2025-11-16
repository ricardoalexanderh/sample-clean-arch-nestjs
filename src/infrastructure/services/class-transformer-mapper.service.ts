import { MapperService } from '@Application/common/interfaces/mapper.service';
import { Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';

@Injectable()
export class ClassTransformerMapperService extends MapperService {
  constructor() {
    super();
  }

  mapArray<T, V>(destination: ClassConstructor<T>, source: V[]): T[] {
    return plainToInstance<T, V>(destination, source, {
      excludeExtraneousValues: true,
      excludePrefixes: ['__', '_'],
    });
  }

  map<T, V>(destination: ClassConstructor<T>, source: V): T {
    return plainToInstance<T, V>(destination, source, {
      excludeExtraneousValues: true,
      excludePrefixes: ['__', '_'],
    });
  }
}
