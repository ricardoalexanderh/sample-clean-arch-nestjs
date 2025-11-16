## Description

API with CQS + Clean Architecture, Hexagon Architecture, Onion Architecture, and Screaming Architecture. We also apply SOLID Principles

## Installation

```bash
$ npm install
```

## Running the app

```bash
# development
$ npm run start

# debug
$ npm run start:debug

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod

# build
$ npm run build
```

## Useful commands
```bash
# refresh schema from dev db
$ npm run prisma:dbpull:dev

# refresh schema from prod db
$ npm run prisma:dbpull:dev

# regenerate prisma client
$ npx prisma generate

# format prisma schema with better case
$ cd prisma
$ prisma-case-format
```

## Technical Decision

1. Use of Exception instead of Return Object
 * Throwing Exception is expensive, but in most cases our method will always return successfully. Wrapping return values in Return Object will cause a bit of a performance impact
 * In terms of productivity, Exception is better and we can utilize Exceptions Filters to handle the API Responses when an error occured
2. Our philosophy is based on Clean Architecture, so the dependency is inwards (one level), not ourwards. Core layers is independent of external framework and libraries. But we can decide to choose our "married frameworks/libraries" and use it from within our inner layers. In this case our "married frameworks" are:
 * Prisma (ORM)
 * NestJS CQRS
 * class-transformer
 * Passport
 * JWT
3. We use Dto instead of View Models for the communication between Controller & Application Layer
 * The Dto will not contain logic, other than validation and mapper
 * The handlers will be mostly being used once, so the return value from handlers equals to the api response. View models can be defined within the frontend app / web layer
4. Create Handlers (both Query and Command) as needed, and do not expose to many parameters / flexibilities. Focus on 1 or individual use cases only
5. Our Handlers equal to Use Cases / Interactors
 * We combine Clean Architecture + CQS / CQRS
6. Models is an entity wrapper, and designed as an aggregate / aggregate root
7. Models can have basic and custom events when needed (onCreated, onUpdated, onDeleted, onLoggedIn), and called from within Commands. At the moment we do not enforce this event using abstract class / method
8. We never provide basic events for Queries, unless it is needed (ex. for updating cache using Sagas)
9. web-api is at the same level with infrastructure, we split the folders for more clarity
 * web-api is more related to controllers and supporting classes (interceptors, guards, etc.)
 * infrastructure is more related to concrete implementation that has connection with external resources (external api, file storage, etc.)
10. Command Handler may call/send another Command (for certain cases only, and named that class with xxxInteractorHandler), especially if it is synchronous, ex. we need the return values, if not then just publish an event(s) from the Command Handler. It is due to these reasons:
 * Single Responsibility: If you can't aggregate use-cases, then each can't really be single responsibility. Without aggregation, it means domain logic ends up in the presentation layer, defeating the purpose.
 * Orchestration: for instance if you need to fetch multiple data sources and persist to a repository. A use case which will run all of those child use cases is required, ensuring things like order of operations and concurrency are correctly implemented. This I think is the most compelling reason for calling other use cases.
11. Command Handler or Query Handler cannot call/send another Query
12. Event handlers are only used for side-effect that affected internal resources (ex. update data, audits, etc.)
13. Sagas are only used for side-effects that affected external resources (ex. caching, send notification, send data/action to other system, send email, etc.)
14. Event handlers are mostly inside the Application layers, and can be inside domain layer on certain cases (ex. simple event only related to that entities)
15. Mostly all exceptions are inside Application layer, even exceptions that are being used by Infrastructure layer
16. Custom validators have dependecies to repository, rather than sending query / command to improve performance. We are treating the customer validators as a handler / logic handling
17. Only Command that are exposed to controllers that can be mapped to Dto, we call this external commands
18. Only external commands that are currently validated

## Dev Flow
1. Create a new Dto (Application), and add some validation
2. Create a new Command or Query (Application)
3. Create a new Command or Query Handler (Application)
4. Create a new Model when needed (Domain)
5. *Optional* Create a new Domain Event, Event Handler (Domain)
6. *Optional* Create a new Event, Event Handler, Sagas (Application)
7. *Optional* Create an Interactor Command to aggregate multiple Commands (Application)
8. Create a new Controller/Endpoint and call the Command or Query (WebApi)
9. Register all Handlers inside the related xxx.module.ts (WebApi)