# auth-service

Identity service: users, passwords, roles, and JWT issuing. Fastify + Prisma +
PostgreSQL. Other services never FK to this DB — they reference users by the JWT
`sub` (user id).

## Endpoints

- `POST /auth/register` — create a user, return `{ user, accessToken }`.
- `POST /auth/login` — verify credentials, return `{ user, accessToken }`.
- `GET /auth/me` — return the current user from the Bearer token.
- `GET /health` — liveness check.

> The three `/auth/*` routes are currently **501 stubs** (scaffold). Logic
> (bcrypt + zod + `@repo/shared` JWT) lands in the next step.

## Local development

```bash
cp .env.example .env            # then edit secrets
docker compose up -d            # Postgres on host port 5433
pnpm --filter @repo/auth-service db:generate
pnpm --filter @repo/auth-service db:push
pnpm --filter @repo/auth-service dev   # listens on :4001
```

## Environment

See `.env.example`. `JWT_SECRET` must match the gateway's so it can verify
tokens this service signs.

## Layout

```
src/
  index.ts          # entrypoint: load env, build app, listen
  app.ts            # buildApp(): Fastify instance + route registration
  env.ts            # zod-validated environment
  lib/prisma.ts     # PrismaClient singleton
  routes/
    health.ts       # GET /health
    auth.ts         # POST /auth/register|login, GET /auth/me (stubs)
prisma/
  schema.prisma     # User model + Role enum
docker-compose.yml  # dedicated Postgres (one DB per service)
```
