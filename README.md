# Afterhours API

NestJS API for user accounts, authentication sessions, producers, beats, and beat licenses. It uses PostgreSQL through Prisma ORM 7.

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL

## Setup

```bash
npm ci
cp .env.example .env
```

Edit `.env` with a PostgreSQL connection string, a random access-token secret, and a separate random refresh-token pepper. Both secrets must contain at least 32 bytes and no whitespace. For example, generate each with `openssl rand -hex 32` and paste the results into the matching variables.

The Observe key and secret are optional locally, but must be provided together. To link this app to NestJS Observe, run `npx @nestjs/observe link`; it writes the credentials to `.env`. Production deployments should provide secrets through the deployment environment.

Apply the existing migrations to your development database and start the API:

```bash
npm run db:migrate:dev
npm run start:dev
```

The build and start scripts generate the Prisma client before running. You can generate it directly with `npm run db:generate`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run build` | Generate Prisma Client and compile the API |
| `npm run start:dev` | Run the API in watch mode |
| `npm run start:prod` | Run the compiled API |
| `npm run lint` | Lint source and test files |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run db:validate` | Validate the Prisma schema |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate:dev` | Create and apply development migrations |
| `npm run db:status` | Show migration status |
| `npm run db:check` | Compare the configured database with the Prisma schema |
| `npm run db:studio` | Open Prisma Studio |

`npm run db:reset` deletes data in the configured database before reapplying migrations. Use it only when you intend to reset a development database.

## Project layout

```text
src/
  auth/        Authentication module
  beats/       Beat catalog module
  common/      Shared filters and interceptors
  config/      Environment schema and typed configuration
  generated/   Generated Prisma Client (created by Prisma)
  prisma/      Prisma service, schema, and migrations
  users/       User module
test/          End-to-end tests
```

Feature modules keep their controllers, services, DTOs, and entities together. Shared application behavior lives under `common/`.
