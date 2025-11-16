# ArsiPro API v2 - Complete Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Project Structure](#project-structure)
4. [Environment Variables](#environment-variables)
5. [Setup and Installation](#setup-and-installation)
6. [Running and Building](#running-and-building)
7. [API Endpoints](#api-endpoints)
8. [Adding New Endpoints](#adding-new-endpoints)
9. [Layer Correlation](#layer-correlation)
10. [Important Commands](#important-commands)
11. [Global npm Packages](#global-npm-packages)
12. [Technical Decisions](#technical-decisions)

---

## Overview

ArsiPro API v2 is a NestJS-based API built with **Clean Architecture**, **CQRS (Command Query Responsibility Segregation)**, **Hexagonal Architecture**, and follows **SOLID principles**. The system manages architectural projects, user management, payments, and project lifecycle workflows.

### Technology Stack
- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT with Passport
- **Payment Gateway**: Xendit
- **OTP Service**: Verihubs
- **Chat Service**: Qiscus
- **Storage**: AWS S3 / Google Cloud Storage
- **Email**: Mailchimp Mandrill
- **Push Notifications**: Firebase FCM
- **Node Version**: 16.20.2
- **NPM Version**: 8.19.4

---

## Architecture

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                       WEB-API LAYER                          │
│  (Controllers, Guards, Interceptors, Decorators, Pipes)     │
└────────────┬────────────────────────────────────┬───────────┘
             │                                    │
             │ Commands/Queries                   │ DTOs
             ▼                                    │
┌────────────────────────────────────────────────┼───────────┐
│              APPLICATION LAYER                  │           │
│  ┌─────────────────────────────────────────────▼─────────┐ │
│  │  Commands & Queries                                   │ │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────┐           │ │
│  │  │ Commands │  │ Queries  │  │   DTOs    │           │ │
│  │  └──────────┘  └──────────┘  └───────────┘           │ │
│  │                                                        │ │
│  │  ┌──────────────────────────────────────────────────┐ │ │
│  │  │          Command/Query Handlers                  │ │ │
│  │  │        (Use Cases / Interactors)                 │ │ │
│  │  └──────────────────────────────────────────────────┘ │ │
│  │                                                        │ │
│  │  ┌──────────────────────────────────────────────────┐ │ │
│  │  │     Events & Event Handlers (Sagas)              │ │ │
│  │  └──────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────┬────────────────────────────────────────────────┘
             │ Uses Domain Models
             ▼
┌─────────────────────────────────────────────────────────────┐
│                      DOMAIN LAYER                            │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────────┐ │
│  │   Models     │  │ Domain Events │  │     Enums        │ │
│  │ (Aggregates) │  │               │  │                  │ │
│  └──────────────┘  └───────────────┘  └──────────────────┘ │
└────────────┬────────────────────────────────────────────────┘
             │
             │ Implements Interfaces
             ▼
┌─────────────────────────────────────────────────────────────┐
│                  INFRASTRUCTURE LAYER                        │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────────┐ │
│  │ Repositories │  │   Services    │  │   Auth/JWT       │ │
│  │  (Prisma)    │  │ (External API)│  │   (Passport)     │ │
│  └──────────────┘  └───────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### CQRS Pattern Flow

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│  Controller  │─────▶│   Command    │─────▶│   Handler    │
│              │      │   Bus        │      │  (Use Case)  │
└──────────────┘      └──────────────┘      └──────┬───────┘
                                                    │
                                                    ▼
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│  Controller  │─────▶│    Query     │─────▶│   Handler    │
│              │      │    Bus       │      │  (Use Case)  │
└──────────────┘      └──────────────┘      └──────────────┘
```

### Request/Response Flow

```
HTTP Request
     │
     ▼
┌─────────────────┐
│  Middleware     │  (Logging, Body Parsing)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Guard          │  (JWT Auth, Local Auth)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Pipe           │  (Validation, Transformation)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Controller     │  (Route Handler)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Command/Query  │  (CQRS Bus)
│  Bus            │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Handler        │  (Business Logic)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Repository     │  (Data Access)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Interceptor    │  (Response Transform)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Exception      │  (Error Handling)
│  Filter         │
└────────┬────────┘
         │
         ▼
   HTTP Response
```

---

## Project Structure

```
arsipro_api/
├── src/
│   ├── core/                          # Core business logic (Domain + Application)
│   │   ├── application/               # Application layer (CQRS)
│   │   │   ├── common/                # Common utilities, exceptions, decorators
│   │   │   │   ├── decorators/        # Custom decorators
│   │   │   │   ├── dtos/              # Common DTOs
│   │   │   │   ├── exceptions/        # Application exceptions
│   │   │   │   └── interfaces/        # Service interfaces
│   │   │   ├── master/                # Master data (banks, project types, etc.)
│   │   │   │   ├── dtos/
│   │   │   │   ├── queries/
│   │   │   │   │   ├── impl/          # Query implementations
│   │   │   │   │   └── handlers/      # Query handlers
│   │   │   │   └── commands/          # (if needed)
│   │   │   ├── user/                  # User management
│   │   │   │   ├── dtos/
│   │   │   │   │   ├── inputs/        # Input DTOs
│   │   │   │   │   └── outputs/       # Output DTOs
│   │   │   │   ├── commands/
│   │   │   │   │   ├── impl/          # Command implementations
│   │   │   │   │   └── handlers/      # Command handlers
│   │   │   │   ├── queries/
│   │   │   │   │   ├── impl/
│   │   │   │   │   └── handlers/
│   │   │   │   ├── events/            # Application events
│   │   │   │   │   └── impl/
│   │   │   │   └── sagas/             # Event sagas (side effects)
│   │   │   ├── project/               # Project management
│   │   │   │   ├── dtos/
│   │   │   │   ├── commands/
│   │   │   │   ├── queries/
│   │   │   │   ├── events/
│   │   │   │   └── sagas/
│   │   │   └── payment/               # Payment processing
│   │   │       ├── dtos/
│   │   │       ├── commands/
│   │   │       ├── queries/
│   │   │       └── sagas/
│   │   └── domain/                    # Domain layer (Business entities)
│   │       ├── common/                # Base models, enums
│   │       │   ├── enums/
│   │       │   └── abstract.model.ts
│   │       ├── events/                # Domain events
│   │       │   ├── user/
│   │       │   ├── project/
│   │       │   └── payment/
│   │       └── models/                # Domain models (aggregates)
│   │           ├── user/
│   │           ├── project/
│   │           └── payment/
│   ├── infrastructure/                # Infrastructure layer
│   │   ├── auth/                      # Authentication (Passport, JWT)
│   │   │   ├── passport-jwt.service.ts
│   │   │   └── jwt.strategy.ts
│   │   ├── common/                    # Common infrastructure utilities
│   │   ├── repositories/              # Data access (Prisma)
│   │   │   └── prisma.repository.ts
│   │   └── services/                  # External services
│   │       ├── i18n-localization.service.ts
│   │       ├── class-transformer-mapper.service.ts
│   │       └── ...
│   ├── web-api/                       # Web API layer (Controllers, Guards, etc.)
│   │   ├── common/
│   │   │   └── enums/
│   │   ├── config/                    # Configuration files
│   │   │   ├── app.config.ts
│   │   │   ├── arsitag-api.config.ts
│   │   │   ├── aws-s3.config.ts
│   │   │   ├── firebase.config.ts
│   │   │   ├── qiscus-api.config.ts
│   │   │   ├── verihubs-api.config.ts
│   │   │   └── xendit-api.config.ts
│   │   ├── controllers/               # API Controllers
│   │   │   ├── user/
│   │   │   │   ├── user.controller.ts
│   │   │   │   └── user.module.ts
│   │   │   ├── project/
│   │   │   │   ├── project.controller.ts
│   │   │   │   └── project.module.ts
│   │   │   ├── master/
│   │   │   │   ├── master.controller.ts
│   │   │   │   └── master.module.ts
│   │   │   └── payment/
│   │   │       ├── payment.controller.ts
│   │   │       └── payment.module.ts
│   │   ├── decorators/                # Custom decorators
│   │   │   ├── public.decorator.ts
│   │   │   ├── success-response-message.decorator.ts
│   │   │   └── inject-request-to.decorator.ts
│   │   ├── exception-filters/         # Exception filters
│   │   │   ├── all-exceptions.filter.ts
│   │   │   └── validation-exception.filter.ts
│   │   ├── guards/                    # Authentication guards
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── local-auth.guard.ts
│   │   ├── interceptors/              # Response interceptors
│   │   │   ├── success-response-transform.interceptor.ts
│   │   │   └── decimal-format.interceptor.ts
│   │   ├── pipes/                     # Validation pipes
│   │   │   └── trim-string.pipe.ts
│   │   ├── middlewares/               # Middlewares
│   │   └── i18n/                      # Internationalization
│   │       └── en/                    # English translations
│   ├── app.module.ts                  # Root application module
│   └── main.ts                        # Application entry point
├── prisma/
│   └── schema.prisma                  # Database schema
├── dist/                              # Build output
├── node_modules/                      # Dependencies
├── .env                               # Environment variables
├── .env-development                   # Development environment variables
├── package.json                       # Project dependencies and scripts
├── tsconfig.json                      # TypeScript configuration
├── nest-cli.json                      # NestJS CLI configuration
└── README.md                          # Project overview
```

### Layer Responsibilities

```
┌────────────────────────────────────────────────────────────┐
│                     WEB-API LAYER                          │
│  Responsibility: HTTP requests, routing, validation,       │
│                  authentication, response formatting        │
└────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────┐
│                  APPLICATION LAYER                          │
│  Responsibility: Use cases, business logic orchestration,   │
│                  CQRS commands/queries, DTOs                │
└────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────┐
│                    DOMAIN LAYER                             │
│  Responsibility: Core business rules, domain models,        │
│                  domain events, business invariants         │
└────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────┐
│                INFRASTRUCTURE LAYER                         │
│  Responsibility: Database access, external APIs,            │
│                  third-party services, file storage         │
└────────────────────────────────────────────────────────────┘
```

---

## Environment Variables

### Application Configuration

| Variable | Description | Example |
|----------|-------------|---------|
| `APP_NAME` | Application name | `"API"` |
| `APP_DESCRIPTION` | API description for documentation | `"API documentation"` |
| `APP_TAG` | API tag for Swagger | `"api"` |
| `APP_VERSION` | API version | `"1.0"` |
| `APP_PORT` | Port number for the server | `3000` |
| `DB_MAX_WAIT_TIME` | Database connection timeout | `10000` (ms) |
| `DB_TIMEOUT` | Database query timeout | `60000` (ms) |

### Mobile App Version Control

| Variable | Description | Example |
|----------|-------------|---------|
| `IOS_APP_VERSION` | iOS app version | `"1.0.0"` |
| `ANDROID_APP_VERSION` | Android app version | `"1.0.0"` |
| `IOS_MAJOR_UPDATE` | iOS requires major update | `"false"` |
| `ANDROID_MAJOR_UPDATE` | Android requires major update | `"false"` |

### Arsitag API (External Service)

| Variable | Description | Required |
|----------|-------------|----------|
| `ARSITAG_LOGIN_API_URL` | Arsitag login endpoint | Yes |
| `ARSITAG_REGISTER_API_URL` | Arsitag registration endpoint | Yes |
| `ARSITAG_FEE_API_URL` | Project fee calculation endpoint | Yes |
| `ARSITAG_CHANGE_PASSWORD_API_URL` | Password change endpoint | Yes |
| `ARSITAG_SEND_OTP_API_URL` | OTP send endpoint | Yes |
| `ARSITAG_VERIFY_OTP_API_URL` | OTP verification endpoint | Yes |

### Qiscus API (Chat Service)

| Variable | Description | Required |
|----------|-------------|----------|
| `QISCUS_LOGIN_API_URL` | Qiscus user login/register endpoint | Yes |
| `QISCUS_CREATE_ROOM_API_URL` | Create chat room endpoint | Yes |
| `QISCUS_ADD_ROOM_PARTICIPANTS_API_URL` | Add participants endpoint | Yes |
| `QISCUS_APP_ID` | Qiscus application ID | Yes |
| `QISCUS_SECRET` | Qiscus secret key | Yes |
| `QISCUS_DEFAULT_USER_PASSWORD` | Default password for Qiscus users | Yes |

### Xendit API (Payment Gateway)

| Variable | Description | Required |
|----------|-------------|----------|
| `XENDIT_SECRET` | Xendit API secret key | Yes |
| `XENDIT_CALLBACK_VERIFICATION_TOKEN` | Callback verification token | Yes |

**Note**: Use `xnd_development_xxx` for development and `xnd_production_xxx` for production.

### Verihubs API (OTP Service)

| Variable | Description | Required |
|----------|-------------|----------|
| `VERIHUBS_SEND_OTP_API_URL` | OTP send endpoint | Yes |
| `VERIHUBS_VERIFY_OTP_API_URL` | OTP verification endpoint | Yes |
| `VERIHUBS_APP_ID` | Verihubs application ID | Yes |
| `VERIHUBS_API_KEY` | Verihubs API key | Yes |

### AWS S3 (File Storage)

| Variable | Description | Required |
|----------|-------------|----------|
| `AWS_S3_ACCESS_ID` | AWS access key ID | Yes |
| `AWS_S3_SECRET_KEY` | AWS secret access key | Yes |
| `AWS_S3_REGION` | AWS region | Yes (e.g., `ap-southeast-1`) |
| `AWS_S3_VERSION` | AWS SDK version | Yes (e.g., `latest`) |
| `AWS_S3_BUCKET` | S3 bucket name | Yes |

### Google Cloud Platform (Alternative Storage)

| Variable | Description | Required |
|----------|-------------|----------|
| `GCP_PROJECT_ID` | GCP project ID | If using GCP |
| `GCP_STORAGE_BUCKET` | GCS bucket name | If using GCP |
| `GCP_KEY_FILENAME` | Path to service account key | If using GCP |

### Mailchimp Mandrill (Email Service)

| Variable | Description | Required |
|----------|-------------|----------|
| `MAILCHIMP_MANDRILL_FROM_EMAIL` | Sender email address | If email enabled |
| `MAILCHIMP_MANDRILL_FROM_NAME` | Sender name | If email enabled |
| `MAILCHIMP_MANDRILL_API_KEY` | Mandrill API key | If email enabled |
| `MAILCHIMP_MANDRILL_ACTIVE` | Enable/disable email service | Yes |

### Firebase (Push Notifications)

| Variable | Description | Required |
|----------|-------------|----------|
| `FIREBASE_CREDENTIAL_JSON` | Base64 encoded Firebase credentials | Yes |
| `FIREBASE_ACTIVE` | Enable/disable Firebase | Yes |

**Note**: The `FIREBASE_CREDENTIAL_JSON` should be the service account JSON file encoded in Base64.

### Database

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL connection string | Yes |

**Format**: `mysql://username:password@host:port/database`

**Example**: `mysql://root:password@localhost:3306/arsiproDB`

---

## Setup and Installation

### Prerequisites

Ensure you have the following installed:
- Node.js v16.20.2
- npm v8.19.4
- MySQL database
- Git

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd arsipro_api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Copy the example environment file
   cp env-example .env

   # Edit .env file with your configuration
   nano .env
   ```

4. **Generate Prisma client**
   ```bash
   npx prisma generate
   ```

5. **Run database migrations** (if needed)
   ```bash
   # Pull schema from existing database
   npm run prisma:dbpull

   # Generate Prisma client after schema changes
   npx prisma generate
   ```

6. **Verify installation**
   ```bash
   npm run build
   ```

---

## Running and Building

### Development Mode

```bash
# Run in development mode (with watch mode)
npm run start:dev

# Run in debug mode
npm run start:debug

# Run normally
npm run start
```

The API will be available at `http://localhost:3000` (or the port specified in `.env`).

### Production Mode

```bash
# Build the application
npm run build

# Run in production mode
npm run start:prod
```

### Accessing API Documentation

Once the server is running, access the Swagger documentation at:

```
http://localhost:3000/swagger
```

### Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e

# Debug tests
npm run test:debug
```

---

## API Endpoints

### Base URL
```
http://localhost:3000/v1
```

### Authentication

All endpoints (except public ones) require JWT authentication via Bearer token in the Authorization header:

```
Authorization: Bearer <jwt-token>
```

### Endpoint Categories

```
┌─────────────────────────────────────────────────────────────┐
│                      API ENDPOINTS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │    USER     │  │   PROJECT   │  │   PAYMENT   │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│         │                 │                 │              │
│         ▼                 ▼                 ▼              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   MASTER    │  │             │  │             │        │
│  └─────────────┘  │             │  │             │        │
│                   │             │  │             │        │
└───────────────────┴─────────────┴───┴─────────────────────┘
```

### 1. User Endpoints (`/v1/user`)

#### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/user/login` | Public | User login |
| `POST` | `/user/ho` | Public | Register homeowner (HO) |
| `POST` | `/user/validate-otp` | Required | Validate OTP |
| `POST` | `/user/resend-otp` | Required | Resend OTP |
| `POST` | `/user/logout` | Required | User logout |
| `POST` | `/user/refresh-token` | Required | Refresh JWT token |
| `DELETE` | `/user` | Required | Delete user account |

#### Profile Management

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `PUT` | `/user` | Required | Update user profile |
| `GET` | `/user/notification` | Required | Get user notifications |
| `POST` | `/user/notification` | Required | Update notification |
| `POST` | `/user/chat-notification` | Required | Send chat notification |

#### Bank Account Management (PRO Users)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/user/pro/bank-account` | Required | Add bank account |
| `GET` | `/user/pro/bank-account` | Required | Get all bank accounts |
| `PUT` | `/user/pro/bank-account/:bankAccountId` | Required | Update bank account |
| `DELETE` | `/user/pro/bank-account/:bankAccountId` | Required | Delete bank account |

### 2. Project Endpoints (`/v1/project`)

#### Project Listing

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/project/in-progress/pro` | Required | Get in-progress projects (PRO view) |
| `GET` | `/project/completed/pro` | Required | Get completed projects (PRO view) |
| `GET` | `/project/in-progress/ho` | Required | Get in-progress projects (HO view) |
| `GET` | `/project/completed/ho` | Required | Get completed projects (HO view) |
| `GET` | `/project/in-progress/list` | Required | Get all in-progress projects |

#### Project Details

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/project/:projectId` | Required | Get project details |
| `GET` | `/project/:projectId/summary` | Required | Get project summary |
| `GET` | `/project/:projectId/history` | Required | Get project history |
| `GET` | `/project/:projectId/balance` | Required | Get deposit balance |

#### Quotation Management

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/project/quotation` | Required | Submit new quotation |
| `PUT` | `/project/:projectId/quotation` | Required | Resubmit quotation |
| `PUT` | `/project/:projectId/accept` | Required | Accept quotation (HO) |
| `PUT` | `/project/:projectId/revise` | Required | Reject/revise quotation (HO) |
| `PUT` | `/project/:projectId/job` | Required | Submit additional quotation |

#### Job Management

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/project/:projectId/job` | Required | Get job list |
| `POST` | `/project/:projectId/job/:jobId/progress` | Required | Update job progress |
| `GET` | `/project/:projectId/job/:jobId/progress/:messageId` | Required | Get progress status |
| `PUT` | `/project/:projectId/job/:jobId/progress/:messageId/approve` | Required | Approve progress update |
| `PUT` | `/project/:projectId/job/:jobId/progress/:messageId/reject` | Required | Reject progress update |
| `DELETE` | `/project/:projectId/job/:jobId/progress/:messageId` | Required | Cancel progress update |

#### Team Member Management

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/project/:projectId/member` | Required | Get project members |
| `POST` | `/project/:projectId/member` | Required | Invite member |
| `PUT` | `/project/:projectId/member/:memberId` | Required | Update member access |
| `DELETE` | `/project/:projectId/member/:memberId` | Required | Remove member |

#### Invoice & Payment

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/project/:projectId/invoice/:invoiceId/send` | Required | Send invoice |
| `POST` | `/project/:projectId/invoice/:invoiceId/stage` | Required | Split payment into stages |
| `DELETE` | `/project/:projectId/invoice/:invoiceId/stage/:stageId` | Required | Delete payment stage |
| `GET` | `/project/:projectId/invoice/:invoiceId/stage/:stageId/va/:bankId` | Required | Get VA payment instructions |
| `GET` | `/project/:projectId/invoice/:invoiceId/stage/:stageId/transfer/:bankId` | Required | Get transfer payment instructions |
| `POST` | `/project/:projectId/invoice/:invoiceId/stage/:stageId/bank/:bankId/payment-proof` | Required | Upload payment proof |

#### Rating & Completion

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/project/:projectId/invoice/:invoiceId/rating` | Required | Rate invoice |
| `PUT` | `/project/:projectId/invoice/:invoiceId/rating` | Required | Update invoice rating |
| `POST` | `/project/:projectId/rating` | Required | Rate project |
| `PUT` | `/project/:projectId/rating` | Required | Update project rating |
| `PUT` | `/project/:projectId/complete-retention` | Required | Complete retention period |
| `PUT` | `/project/:projectId/stop` | Required | Stop project |

#### Documents

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/project/:projectId/document/:documentId/file` | Required | Download project document |
| `GET` | `/project/:projectId/additional-document/:documentId/file` | Required | Download additional document |

#### Deposit Management

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/project/:projectId/deposit` | Required | Request deposit withdrawal |

### 3. Master Data Endpoints (`/v1/master`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/master/banks` | Public | Get all banks |
| `GET` | `/master/project-purposes` | Public | Get project purposes |
| `GET` | `/master/project-types` | Public | Get project types |
| `GET` | `/master/app-version` | Public | Get app version info |

### 4. Payment Endpoints (`/v1/payment`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/payment/va-banks` | Required | Get all VA banks |
| `POST` | `/payment/generate-va` | Required | Generate virtual account |
| `POST` | `/payment/va-payment-callback` | Public | Xendit VA payment callback |
| `POST` | `/payment/bank-transfer-payment-callback` | Public | Xendit transfer callback |

### HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| `200` | OK | Successful GET request |
| `201` | Created | Successful POST (resource created) |
| `204` | No Content | Successful PUT/DELETE (no response body) |
| `400` | Bad Request | Validation error |
| `401` | Unauthorized | Authentication required/failed |
| `403` | Forbidden | Insufficient permissions |
| `404` | Not Found | Resource not found |
| `409` | Conflict | Resource already exists |
| `500` | Internal Server Error | Server error |

---

## Adding New Endpoints

### Step-by-Step Process

```
┌─────────────────────────────────────────────────────────────┐
│              Adding New Endpoint Workflow                    │
└─────────────────────────────────────────────────────────────┘

1. Create DTOs            (src/core/application/{module}/dtos)
         │
         ▼
2. Create Command/Query   (src/core/application/{module}/commands|queries/impl)
         │
         ▼
3. Create Handler         (src/core/application/{module}/commands|queries/handlers)
         │
         ▼
4. Create Domain Model    (src/core/domain/models) [if needed]
         │
         ▼
5. Create Events          (src/core/application|domain/events) [if needed]
         │
         ▼
6. Create Interactor      (src/core/application/{module}/commands) [if needed]
         │
         ▼
7. Create Controller      (src/web-api/controllers/{module})
         │
         ▼
8. Register in Module     (src/web-api/controllers/{module}/{module}.module.ts)
```

### Detailed Example: Adding a GET Endpoint

Let's add an endpoint to get a user's profile.

#### 1. Create Output DTO

**File**: `src/core/application/user/dtos/outputs/user-profile.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty()
  userId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  mobilePhone: string;

  @ApiProperty()
  profileType: number;
}
```

#### 2. Create Query

**File**: `src/core/application/user/queries/impl/get-user-profile.query.ts`

```typescript
import { BaseQuery } from '@Application/common/base.query';

export class GetUserProfileQuery extends BaseQuery {
  constructor(
    public readonly payload: {
      userId: number;
    },
  ) {
    super();
  }
}
```

#### 3. Create Query Handler

**File**: `src/core/application/user/queries/handlers/get-user-profile.handler.ts`

```typescript
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetUserProfileQuery } from '../impl/get-user-profile.query';
import { UserProfileDto } from '../../dtos/outputs/user-profile.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';

@QueryHandler(GetUserProfileQuery)
export class GetUserProfileHandler implements IQueryHandler<GetUserProfileQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetUserProfileQuery): Promise<UserProfileDto> {
    const user = await this.prismaRepository.userEntity.findUnique({
      where: { id: query.payload.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapperService.map(user, UserProfileDto);
  }
}
```

#### 4. Add Endpoint to Controller

**File**: `src/web-api/controllers/user/user.controller.ts`

```typescript
import { Controller, Get, Request } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth } from '@nestjs/swagger';
import { GetUserProfileQuery } from '@Application/user/queries/impl/get-user-profile.query';
import { UserRequestParam } from '@Application/common/dtos/user-request-param.dto';

@Controller('user')
export class UserController {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiBearerAuth('access-token')
  @Get('profile')
  async getProfile(@Request() userRequestParam: UserRequestParam) {
    return this.queryBus.execute(
      new GetUserProfileQuery({
        userId: userRequestParam.user.userId,
      }),
    );
  }
}
```

#### 5. Register Handler in Module

**File**: `src/web-api/controllers/user/user.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { UserController } from './user.controller';
import { GetUserProfileHandler } from '@Application/user/queries/handlers/get-user-profile.handler';

const QueryHandlers = [
  GetUserProfileHandler,
  // ... other handlers
];

@Module({
  imports: [CqrsModule],
  controllers: [UserController],
  providers: [...QueryHandlers],
})
export class UserModule {}
```

### Detailed Example: Adding a POST Endpoint

Let's add an endpoint to create a project.

#### 1. Create Input DTO

**File**: `src/core/application/project/dtos/inputs/create-project.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  projectName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  projectTypeId: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  buildingArea: number;
}
```

#### 2. Create Command

**File**: `src/core/application/project/commands/impl/create-project.command.ts`

```typescript
import { BaseCommand } from '@Application/common/base.command';

export class CreateProjectCommand extends BaseCommand {
  constructor(
    public readonly payload: {
      userId: number;
      projectName: string;
      location: string;
      projectTypeId: number;
      buildingArea: number;
    },
  ) {
    super();
  }
}
```

#### 3. Create Command Handler

**File**: `src/core/application/project/commands/handlers/create-project.handler.ts`

```typescript
import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { CreateProjectCommand } from '../impl/create-project.command';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { ProjectCreatedEvent } from '@Domain/events/project/project-created.event';

@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler implements ICommandHandler<CreateProjectCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateProjectCommand): Promise<void> {
    const project = await this.prismaRepository.projectEntity.create({
      data: {
        projectName: command.payload.projectName,
        location: command.payload.location,
        projectTypeId: command.payload.projectTypeId,
        buildingArea: command.payload.buildingArea,
        ownerId: command.payload.userId,
        // ... other fields
      },
    });

    // Publish domain event
    this.eventBus.publish(
      new ProjectCreatedEvent({
        projectId: project.id,
        ownerId: project.ownerId,
      }),
    );
  }
}
```

#### 4. Add Endpoint to Controller

**File**: `src/web-api/controllers/project/project.controller.ts`

```typescript
import { Controller, Post, Body, Request, HttpCode } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateProjectDto } from '@Application/project/dtos/inputs/create-project.dto';
import { CreateProjectCommand } from '@Application/project/commands/impl/create-project.command';
import { SuccessResponseMessage } from '@WebApi/decorators/success-response-message.decorator';
import { SuccessResponseType } from '@WebApi/common/enums/success-response-type.enum';
import { UserRequestParam } from '@Application/common/dtos/user-request-param.dto';

@Controller('project')
export class ProjectController {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiBearerAuth('access-token')
  @Post()
  @HttpCode(201)
  @SuccessResponseMessage(SuccessResponseType.Created)
  async createProject(
    @Body() createProjectDto: CreateProjectDto,
    @Request() userRequestParam: UserRequestParam,
  ) {
    await this.commandBus.execute(
      new CreateProjectCommand({
        userId: userRequestParam.user.userId,
        ...createProjectDto,
      }),
    );
  }
}
```

#### 5. Register Handler in Module

**File**: `src/web-api/controllers/project/project.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ProjectController } from './project.controller';
import { CreateProjectHandler } from '@Application/project/commands/handlers/create-project.handler';

const CommandHandlers = [
  CreateProjectHandler,
  // ... other handlers
];

@Module({
  imports: [CqrsModule],
  controllers: [ProjectController],
  providers: [...CommandHandlers],
})
export class ProjectModule {}
```

### HTTP Method Guidelines

| Method | Use Case | Returns Data | Idempotent |
|--------|----------|--------------|------------|
| `GET` | Retrieve data | Yes | Yes |
| `POST` | Create new resource | Optional | No |
| `PUT` | Update entire resource | Optional | Yes |
| `PATCH` | Update partial resource | Optional | Yes |
| `DELETE` | Delete resource | Optional | Yes |

---

## Layer Correlation

### Dependency Flow

```
┌───────────────────────────────────────────────────────────┐
│                    DEPENDENCY RULE                         │
│                                                            │
│   Dependencies point INWARD (one level at a time)         │
│   Inner layers know NOTHING about outer layers            │
└───────────────────────────────────────────────────────────┘

         Outer                                    Inner
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Web API    │─────▶│ Application  │─────▶│   Domain    │
│             │      │              │      │             │
│ Controllers │      │  Use Cases   │      │   Models    │
│   Guards    │      │   Commands   │      │   Events    │
│ Interceptors│      │   Queries    │      │             │
└─────────────┘      └──────────────┘      └─────────────┘
         │                   │
         │                   │
         ▼                   ▼
┌─────────────────────────────────────┐
│        Infrastructure               │
│                                     │
│    Repositories    Services         │
│       Auth         External APIs    │
└─────────────────────────────────────┘
```

### Communication Patterns

#### 1. Controller → Application Layer

```typescript
// Controller communicates via Commands/Queries
@Post('register')
async register(@Body() dto: RegisterDto) {
  return this.commandBus.execute(new RegisterCommand(dto));
}
```

#### 2. Application → Domain Layer

```typescript
// Application uses Domain models and events
@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler {
  async execute(command: CreateProjectCommand) {
    // Create domain model
    const project = new ProjectModel({...});

    // Publish domain event
    this.eventBus.publish(new ProjectCreatedEvent(project));
  }
}
```

#### 3. Application → Infrastructure Layer

```typescript
// Application uses infrastructure through interfaces
export interface IFileStorageService {
  uploadFile(file: Buffer): Promise<string>;
}

// Handler depends on interface, not implementation
@CommandHandler(UploadFileCommand)
export class UploadFileHandler {
  constructor(
    private readonly fileStorage: IFileStorageService
  ) {}
}
```

#### 4. Event-Driven Communication

```
┌──────────────┐
│   Handler    │
└──────┬───────┘
       │ publishes
       ▼
┌──────────────┐
│    Event     │
└──────┬───────┘
       │ triggers
       ▼
┌──────────────────────────────────┐
│  Event Handlers / Sagas          │
│                                  │
│  ┌────────────┐  ┌────────────┐ │
│  │  Handler 1 │  │  Saga 1    │ │
│  └────────────┘  └────────────┘ │
│                                  │
│  ┌────────────┐  ┌────────────┐ │
│  │  Handler 2 │  │  Saga 2    │ │
│  └────────────┘  └────────────┘ │
└──────────────────────────────────┘
```

### Layer Interaction Examples

#### Example 1: User Registration Flow

```
┌─────────────────────────────────────────────────────────────┐
│              User Registration Flow                          │
└─────────────────────────────────────────────────────────────┘

1. HTTP POST /user/ho
        │
        ▼
2. UserController.registerHO()
        │
        ▼
3. CommandBus.execute(RegisterHOInteractorCommand)
        │
        ▼
4. RegisterHOInteractorHandler
        │
        ├──▶ Validate user data
        │
        ├──▶ Call external Arsitag API
        │
        ├──▶ Create user in database
        │
        └──▶ Publish UserCreatedEvent
                │
                ├──▶ EventHandler: CreateQiscusUser
                │
                ├──▶ EventHandler: SendWelcomeEmail
                │
                └──▶ EventHandler: LogUserRegistration
```

#### Example 2: Project Quotation Submission

```
┌─────────────────────────────────────────────────────────────┐
│          Project Quotation Submission Flow                   │
└─────────────────────────────────────────────────────────────┘

1. HTTP POST /project/quotation
        │
        ▼
2. ProjectController.submitQuotation()
        │
        ▼
3. CommandBus.execute(SubmitQuotationCommand)
        │
        ▼
4. SubmitQuotationHandler
        │
        ├──▶ Validate project exists
        │
        ├──▶ Calculate fees (external API)
        │
        ├──▶ Create project, jobs, invoice
        │
        ├──▶ Upload documents to S3
        │
        └──▶ Publish ProjectCreatedEvent
                │
                ├──▶ EventHandler: CreateChatRoom
                │
                ├──▶ EventHandler: SendNotification
                │
                └──▶ EventHandler: CreateProjectHistory
```

### Data Flow Patterns

#### Query Flow (Read Operations)

```
┌──────────┐     ┌───────────┐     ┌────────────┐     ┌──────────┐
│Controller│────▶│Query Bus  │────▶│   Handler  │────▶│Repository│
└──────────┘     └───────────┘     └────────────┘     └──────────┘
     ▲                                                        │
     │                                                        │
     │           ┌──────────┐                                │
     └───────────│    DTO   │◀───────────────────────────────┘
                 └──────────┘
```

#### Command Flow (Write Operations)

```
┌──────────┐     ┌───────────┐     ┌────────────┐     ┌──────────┐
│Controller│────▶│Command Bus│────▶│  Handler   │────▶│Repository│
└──────────┘     └───────────┘     └─────┬──────┘     └──────────┘
                                          │
                                          │ publishes
                                          ▼
                                   ┌─────────────┐
                                   │   Events    │
                                   └──────┬──────┘
                                          │
                           ┌──────────────┼──────────────┐
                           │              │              │
                           ▼              ▼              ▼
                    ┌────────────┐ ┌────────────┐ ┌────────────┐
                    │  Handler 1 │ │  Handler 2 │ │   Saga 1   │
                    └────────────┘ └────────────┘ └────────────┘
```

---

## Important Commands

### Development Commands

```bash
# Start development server with hot-reload
npm run start:dev

# Start in debug mode
npm run start:debug

# Run linter
npm run lint

# Format code
npm run format
```

### Build Commands

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Database Commands

```bash
# Pull schema from database (development)
npm run prisma:dbpull

# Generate Prisma client
npm run prisma:generate

# Alternative: using npx
npx prisma generate

# Format Prisma schema
cd prisma && prisma-case-format
```

### Test Commands

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:cov

# Run end-to-end tests
npm run test:e2e

# Debug tests
npm run test:debug
```

### Useful Prisma Commands

```bash
# Open Prisma Studio (database GUI)
npx prisma studio

# Validate schema
npx prisma validate

# Format schema file
npx prisma format

# Create migration (if using migrations)
npx prisma migrate dev --name migration_name

# Reset database (caution: deletes all data)
npx prisma migrate reset
```

---

## Global npm Packages

The following npm packages should be installed globally:

### Required Global Packages

```bash
# NestJS CLI (for project generation and scaffolding)
npm install -g @nestjs/cli

# Prisma CLI (for database management)
npm install -g prisma

# Prisma Case Format (for schema formatting)
npm install -g prisma-case-format

# TypeScript (for development)
npm install -g typescript

# TS-Node (for running TypeScript files directly)
npm install -g ts-node
```

### Optional Global Packages

```bash
# Nodemon (for development)
npm install -g nodemon

# PM2 (for production process management)
npm install -g pm2
```

### Verify Installation

```bash
# Check NestJS CLI version
nest --version

# Check Prisma CLI version
prisma --version

# Check TypeScript version
tsc --version

# Check Node version
node --version

# Check npm version
npm --version
```

---

## Technical Decisions

### 1. Exception Handling vs Return Objects
**Decision**: Use exceptions instead of return objects.

**Rationale**:
- Exceptions are expensive but most operations succeed
- Wrapping everything in return objects impacts performance
- Exception filters provide centralized error handling
- Better productivity and cleaner code

```typescript
// ✓ Preferred approach
@CommandHandler(CreateUserCommand)
export class CreateUserHandler {
  async execute(command: CreateUserCommand) {
    if (existingUser) {
      throw new AlreadyExistsException('User already exists');
    }
    // ... create user
  }
}

// ✗ Avoided approach
async execute(command: CreateUserCommand): Promise<Result<User, Error>> {
  if (existingUser) {
    return Result.fail(new Error('User exists'));
  }
  return Result.ok(user);
}
```

### 2. Clean Architecture Principles
**Decision**: Dependencies point inward (one level at a time).

**Rationale**:
- Core layers are independent of frameworks
- Married frameworks: Prisma, NestJS CQRS, class-transformer, Passport, JWT
- Infrastructure and Web API layers depend on Application/Domain
- Domain has no external dependencies

### 3. DTOs vs View Models
**Decision**: Use DTOs for Controller ↔ Application communication.

**Rationale**:
- DTOs contain validation and mapping logic only
- Handlers are single-use, so return value = API response
- View models can be defined in frontend applications
- Simpler and more straightforward

### 4. Handler Design
**Decision**: Create specific handlers for individual use cases.

**Rationale**:
- One handler = one use case (Single Responsibility)
- Avoid exposing too many parameters
- Focus on specific business requirements
- Easier to maintain and test

### 5. Commands vs Queries
**Decision**: Strict CQRS separation.

**Rationale**:
- Commands modify state, queries retrieve data
- Query handlers NEVER modify state
- Command handlers can call other commands
- Command/Query handlers CANNOT call other queries

```typescript
// ✓ Valid: Command calling another command
@CommandHandler(RegisterUserCommand)
export class RegisterUserHandler {
  async execute(command: RegisterUserCommand) {
    await this.commandBus.execute(new CreateUserCommand(...));
  }
}

// ✗ Invalid: Command calling a query
@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler {
  async execute(command: CreateProjectCommand) {
    // Don't do this!
    const user = await this.queryBus.execute(new GetUserQuery(...));
  }
}
```

### 6. Events vs Sagas
**Decision**: Different responsibilities for events and sagas.

**Event Handlers**:
- Handle internal side effects
- Update database
- Create audit logs
- Located in Application or Domain layer

**Sagas**:
- Handle external side effects
- Send notifications
- Call external APIs
- Send emails
- Located in Application layer

```typescript
// Event Handler (internal)
@EventsHandler(UserCreatedEvent)
export class UserCreatedHandler {
  async handle(event: UserCreatedEvent) {
    // Update database, create audit log
    await this.createAuditLog(event);
  }
}

// Saga (external)
@Saga()
export class NotificationSaga {
  @OnEvent(UserCreatedEvent)
  async onUserCreated(event: UserCreatedEvent) {
    // Send external notification
    await this.fcmService.sendNotification(...);
  }
}
```

### 7. Custom Validators
**Decision**: Validators can access repositories directly.

**Rationale**:
- Improves performance (avoid extra command/query overhead)
- Validators are treated as logic handlers
- Validation happens before main use case execution

### 8. Command Mapping
**Decision**: Only external commands (exposed to controllers) are mapped to DTOs.

**Rationale**:
- Internal commands don't need validation
- Validation occurs at API boundary
- Reduces redundant validation logic

---

## Database Schema Overview

### Entity Relationship Diagram

```
┌──────────────┐
│  UserEntity  │
└──────┬───────┘
       │
       │ 1:N
       ▼
┌──────────────────┐       ┌──────────────────┐
│ BankAccountEntity│       │ProjectEntity     │
└──────────────────┘       └────────┬─────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    │ 1:N           │ 1:N           │ 1:N
                    ▼               ▼               ▼
           ┌────────────┐  ┌────────────┐  ┌────────────┐
           │JobEntity   │  │InvoiceEntity│ │MemberEntity│
           └────────────┘  └──────┬─────┘  └────────────┘
                                  │
                                  │ 1:N
                                  ▼
                         ┌─────────────────┐
                         │PaymentStageEntity│
                         └─────────────────┘
```

### Key Database Tables

- **user**: User accounts (HO and PRO)
- **project**: Projects with status tracking
- **job**: Project jobs/tasks
- **invoice**: Project invoices
- **payment_stage**: Payment stages for invoices
- **bank_account**: User bank accounts
- **notification**: User notifications
- **project_history**: Project audit trail
- **member**: Project team members

---

## Development Workflow

### Adding a New Feature

```
1. Design
   └─▶ Define requirements
   └─▶ Design data model
   └─▶ Plan API endpoints

2. Database
   └─▶ Update Prisma schema (if needed)
   └─▶ Run prisma generate

3. Domain Layer (if needed)
   └─▶ Create/update models
   └─▶ Create domain events

4. Application Layer
   └─▶ Create DTOs
   └─▶ Create commands/queries
   └─▶ Create handlers
   └─▶ Create event handlers/sagas

5. Web API Layer
   └─▶ Create/update controller
   └─▶ Add route handler
   └─▶ Register in module

6. Test
   └─▶ Test endpoint via Swagger
   └─▶ Write unit tests
   └─▶ Write e2e tests

7. Document
   └─▶ Update API documentation
   └─▶ Update README if needed
```

---

## Best Practices

### 1. Naming Conventions

```typescript
// DTOs
CreateUserDto, UpdateUserDto, UserProfileDto

// Commands
CreateUserCommand, UpdateUserCommand

// Queries
GetUserQuery, GetUserListQuery

// Handlers
CreateUserHandler, GetUserHandler

// Events
UserCreatedEvent, UserUpdatedEvent

// Sagas
NotificationSaga, EmailSaga
```

### 2. Error Handling

```typescript
// Use specific exceptions
throw new NotFoundException('User not found');
throw new AlreadyExistsException('Email already registered');
throw new InvalidValidationException('Invalid input');

// Avoid generic exceptions
throw new Error('Something went wrong'); // ✗
```

### 3. Validation

```typescript
// Use class-validator decorators
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  @IsEmail()
  email: string;

  @IsPhoneNumber('ID')
  mobilePhone: string;
}
```

### 4. Authentication

```typescript
// Public endpoints
@Public()
@Get('banks')
async getBanks() { ... }

// Protected endpoints
@ApiBearerAuth('access-token')
@Get('profile')
async getProfile() { ... }
```

### 5. Response Formatting

```typescript
// Success responses
@SuccessResponseMessage(SuccessResponseType.Created)

// HTTP status codes
@HttpCode(204) // No content
@HttpCode(200) // OK
@HttpCode(201) // Created
```

---

## Troubleshooting

### Common Issues

#### 1. Prisma Client Not Generated
```bash
Error: Cannot find module '@prisma/client'
Solution: npm run prisma:generate
```

#### 2. Database Connection Error
```bash
Error: Can't reach database server
Solution: Check DATABASE_URL in .env file
```

#### 3. Port Already in Use
```bash
Error: Port 3000 is already in use
Solution: Change APP_PORT in .env or kill process on port 3000
```

#### 4. JWT Token Invalid
```bash
Error: Unauthorized (401)
Solution: Check token expiration, regenerate token
```

---

## Additional Resources

### Useful Links

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [CQRS Pattern](https://martinfowler.com/bliki/CQRS.html)

### Project Contacts

For questions or support, contact the development team.

---

**Last Updated**: 2025-10-16
**Version**: 2.0
**Maintainer**: ArsiPro Development Team
