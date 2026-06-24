# LMS Platform — Project Context

A learning-management platform: a Google-Classroom-style core (classes,
materials, assignments, grades) plus a Udemy-style paid course marketplace.
Built as a **pnpm + Turborepo monorepo with microservices**.

> Treat the marketplace as a later phase. The classroom core comes first.

## Stack & architecture decisions (do not change without reason)

- **Monorepo:** pnpm workspaces + Turborepo. Scaffolded with `create-turbo`.
- **Backend services:** Fastify + TypeScript. One service per bounded context.
- **Database:** PostgreSQL, **one DB per service** (run via Docker Compose).
- **ORM:** Prisma.
- **Auth:** stateless **JWT (Bearer)**. The auth service signs; the gateway
  verifies. Sign/verify logic + shared types live in `packages/shared` so both
  sides use identical code.
- **API gateway:** single internal entry point. Verifies JWTs, proxies to
  services. Future service routes all sit behind the same `authenticate` guard.
- **Frontend:** Next.js 16 (App Router) in `apps/web`, using a **BFF pattern**:
  the browser only talks to Next.js (same origin) and holds the JWT in an
  **httpOnly cookie** it cannot read. Next.js route handlers proxy to the
  gateway with a `Bearer` token. Never store the JWT in localStorage.

### Service boundaries

- `auth-service` — identity only (users, passwords, roles, JWT issuing).
- `class-service` — classes, join-by-code, enrollments. (not built yet)
- `assignment-service` — assignments + submissions + grading. (not built yet)
- `course-service` — paid courses, lessons, purchases, payouts. (not built yet)
- Materials (images/files/video) + live sessions: decide service placement when
  building. Video-on-demand via a video platform (Mux / Cloudflare Stream /
  Bunny), NOT raw object storage. Live classes: start with a generated
  Jitsi/Meet link; embed WebRTC (LiveKit / 100ms / Daily) only if validated.

**Cross-service rule:** services reference users only by the JWT `sub` (user id).
Never create a cross-database foreign key between services.

## Conventions

- Package scope is **`@repo/*`** (the create-turbo default). Filter builds by
  path if names are ambiguous: `pnpm --filter ./packages/shared build`.
- The Turbo task for type-checking is **`check-types`**, not `typecheck`.
- TypeScript uses **NodeNext** module resolution, so relative imports in `.ts`
  files must use a **`.js`** extension (e.g. `import { x } from "./types.js"`).
- The shared tsconfig has **`noUncheckedIndexedAccess: true`** — array/index
  access yields `T | undefined`; guard it.
- `outDir`/`rootDir` go in each package's own `tsconfig.json`, never in the
  shared `packages/typescript-config/*.json` (paths there resolve relative to
  the config-config folder, which is wrong).
- New service tsconfigs extend `@repo/typescript-config/node.json`.

## Current status

**Done**

- Scaffolded with `create-turbo`. Deleted `apps/docs`. Kept `apps/web`,
  `packages/ui`, `packages/eslint-config`, `packages/typescript-config`.
- `pnpm-workspace.yaml`: added `services/*`.
- `turbo.json`: added `dist/**` to the `build` task `outputs`.
- Added `packages/typescript-config/node.json` (backend config: `lib: ["ES2022"]`,
  `sourceMap`, no DOM).
- Created `packages/shared`: `package.json` (name `@repo/shared`, scripts
  build/dev/check-types), `tsconfig.json`, and `src/{types,jwt,index}.ts`
  (shared `Role`/`PublicUser`/`JwtPayload`/`AuthResponse`/`ApiError` types +
  `signAccessToken`/`verifyAccessToken`/`extractBearer`).

**In progress / verify first**

- `pnpm --filter @repo/shared build` returned "No projects matched". Confirm:
  (1) `packages/shared/package.json` exists, (2) its `name` is exactly
  `@repo/shared`, (3) `pnpm-workspace.yaml` includes `packages/*`, (4) you're at
  the repo root. Then `pnpm install` and rebuild. The shared package building
  cleanly is the gate before any service work.

## Next steps (in order)

1. **Verify `@repo/shared` builds.** (current blocker)
2. **`services/auth-service`** — Fastify + Prisma + Postgres.
   - Prisma schema: `User { id, email @unique, name, passwordHash, role, ... }`,
     `Role` enum `STUDENT | TEACHER`.
   - Endpoints: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`.
   - bcrypt password hashing, zod input validation, JWT via `@repo/shared`.
   - `docker-compose.yml` for Postgres; `.env` with `DATABASE_URL`, `JWT_SECRET`,
     `JWT_EXPIRES_IN`, `AUTH_SERVICE_PORT`.
   - Verify with `curl` before touching the frontend.
3. **`apps/api-gateway`** — Fastify + `@fastify/http-proxy` + `@fastify/cors`.
   - Proxy `/api/auth/*` → auth-service `/auth/*` (public).
   - `authenticate` preHandler verifying the Bearer JWT; demo `/api/protected/whoami`.
4. **`apps/web` auth UI** — replace the scaffold's default pages.
   - `lib/session.ts` (`getCurrentUser` reads httpOnly cookie, calls gateway `/auth/me`).
   - Route handlers `app/api/auth/{login,register,logout}/route.ts` that proxy to
     the gateway and set/clear the httpOnly cookie.
   - Pages: `/login`, `/register`, `/dashboard` (server component, redirects if
     no user). `middleware.ts` protecting `/dashboard`.
   - Decide: keep or remove `packages/ui` (remove its import from `app/page.tsx`
     if removing).
5. **Classroom features** — `class-service`, then assignments, materials,
   live-session links, then the student dashboard (calendar + grades as views).
6. **Paid courses + payments** — last. See payment note below.
7. **Hardening before launch** — refresh tokens + rotation (currently a single
   1-day access token), login rate limiting, email verification, `secure`
   cookies in production.

## Payment note (important for the marketplace phase)

The developer is in **Vietnam**. Stripe does **not** support Vietnamese-registered
businesses for receiving payouts. Options: integrate local gateways (VNPay,
MoMo, ZaloPay) and pay teachers out manually; OR incorporate abroad and use
Stripe Connect / a merchant-of-record (Paddle, Lemon Squeezy). Decide the
payment path before designing the `course-service` schema, since
"platform takes a cut, teacher gets paid out" shapes the data model.

## Local run (once services exist)

```bash
pnpm install
docker compose up -d        # Postgres
pnpm --filter @repo/auth-service db:generate
pnpm --filter @repo/auth-service db:push
pnpm dev                    # web :3000, gateway :8080, auth :4001
```
