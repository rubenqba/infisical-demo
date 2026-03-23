# infisical-demo

A NestJS demo application that integrates with [Infisical](https://infisical.com) to manage secrets and perform KMS encryption/decryption operations. The app exposes a REST API that retrieves secrets from an Infisical project and optionally encrypts/decrypts arbitrary values using Infisical's KMS.

## What it does

At startup, the application authenticates against Infisical using [Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth) (machine identity). Once authenticated, it exposes the following endpoints:

| Method | Path       | Description                                                                                          |
| ------ | ---------- | ---------------------------------------------------------------------------------------------------- |
| `GET`  | `/`        | Lists all secrets in the configured project/environment. Accepts an optional `?tags=tag1,tag2` query parameter to filter secrets by one or more comma-separated tags. |
| `GET`  | `/:id`     | Retrieves the value of a single secret by name                                                       |
| `POST` | `/encrypt` | Encrypts a JSON payload using the configured KMS key                                                 |
| `POST` | `/decrypt` | Decrypts a ciphertext string using the configured KMS key                                            |

Environment variables are validated at startup with [Zod](https://zod.dev) — the application will refuse to start if any required variable is missing or invalid.

## Requirements

- Node.js >= 22
- pnpm >= 10
- An [Infisical](https://infisical.com) account with:
  - A machine identity configured for Universal Auth
  - A project with secrets tagged `api`
  - A KMS key (optional, required only for the encrypt/decrypt endpoints)

## Setup

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd infisical-demo
pnpm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root with the following variables:

```bash
INFISICAL_CLIENT_ID=<your-machine-identity-client-id>
INFISICAL_CLIENT_SECRET=<your-machine-identity-client-secret>
INFISICAL_ENVIRONMENT=dev                        # or 'prod'
INFISICAL_CONFIG_PROJECT_ID=<your-project-id>
INFISICAL_KMS_KEY_ID=<your-kms-key-id>
```

All variables are required. `INFISICAL_ENVIRONMENT` defaults to `dev` if omitted.

## Running the application

```bash
# development
pnpm start

# watch mode (auto-restart on changes)
pnpm start:dev

# production (requires a prior build)
pnpm build && pnpm start:prod
```

The server listens on port `3000` by default. Override with the `PORT` environment variable.

## Building

```bash
pnpm build
```

Compiled output is written to `dist/`.

## Testing

```bash
# run unit tests once
pnpm test

# run unit tests in watch mode
pnpm test:watch

# run e2e tests
pnpm test:e2e

# generate coverage report
pnpm test:cov
```

Tests are located in the `test/` directory. Unit tests use the `*.spec.ts` suffix and e2e tests use `*.e2e-spec.ts`. The test runner is [Vitest](https://vitest.dev).

Unit tests for `AppController` mock `ConfigurationService` using Vitest's `vi.fn()` and cover all four controller methods:

- `getSecrets` — verifies both the no-tags and the comma-separated `?tags` filter scenarios
- `getSecret` — verifies happy-path retrieval and the not-found (`null`) case
- `encryptValue` — verifies the encrypted payload is returned from the service
- `decryptValue` — verifies the ciphertext is passed through and the decrypted result returned

## Code quality

```bash
# lint and auto-fix
pnpm lint

# format with Prettier
pnpm format
```

## Project structure

```
src/
├── main.ts                          # Application entry point
├── app.module.ts                    # Root module — env validation, module wiring
├── app.controller.ts                # REST endpoints
├── app.service.ts                   # Unused stub (NestJS scaffold)
└── configuration/
    ├── configuration.module.ts      # Infisical module wiring
    ├── configuration.service.ts     # Infisical SDK: auth, secrets, KMS
    ├── configuration.options.ts     # Options type definition
    └── configuration.token.ts      # DI injection token
test/
├── app.controller.spec.ts           # Unit tests
└── app.e2e-spec.ts                  # End-to-end tests
```

## Tech stack

|                   |                               |
| ----------------- | ----------------------------- |
| Runtime           | Node.js 22                    |
| Framework         | NestJS 11                     |
| Language          | TypeScript 5.7                |
| Secret management | Infisical SDK 5               |
| Schema validation | Zod 4                         |
| Package manager   | pnpm                          |
| Test runner       | Vitest 4                      |
| Linter            | ESLint 10 + typescript-eslint |
| Formatter         | Prettier 3                    |
