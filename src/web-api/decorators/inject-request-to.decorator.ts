import { applyDecorators, UseInterceptors, UsePipes } from '@nestjs/common';
import { InjectRequestInterceptor } from '@WebApi/interceptors/inject-request.interceptor';
import { StripRequestContextPipe } from '@WebApi/pipes/strip-request-context.pipe';

export function InjectRequestToQuery() {
  return applyDecorators(InjectRequestTo('query'));
}

export function InjectRequestToBody() {
  return applyDecorators(InjectRequestTo('body'));
}

export function InjectRequestToParam() {
  return applyDecorators(InjectRequestTo('param'));
}

function InjectRequestTo(context: 'query' | 'body' | 'param') {
  return applyDecorators(
    UseInterceptors(new InjectRequestInterceptor(context)),
    UsePipes(StripRequestContextPipe),
  );
}
