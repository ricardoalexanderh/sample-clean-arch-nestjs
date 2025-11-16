import { AggregateRoot } from '@nestjs/cqrs';

export abstract class AbstractModel extends AggregateRoot {
  //abstract onCreated();
  //abstract onUpdated();
  //abstract onDeleted();
}
