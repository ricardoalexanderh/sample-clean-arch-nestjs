export abstract class MapperService {
  abstract mapArray<T, V>(destinationClass: unknown, source: V[]): T[];
  abstract map<T, V>(destinationClass: unknown, source: V): T;
}
