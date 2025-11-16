import { Injectable, PipeTransform } from '@nestjs/common';
import { omit } from 'lodash';

@Injectable()
export class StripRequestContextPipe implements PipeTransform {
  transform(value: any) {
    return omit(value, '_requestContext');
  }
}
