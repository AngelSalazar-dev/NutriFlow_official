# App container: implementation plan (plan only, not implemented)

**Goal:** `docker compose up` runs NutriFlow against a local Postgres in development, and the same image runs in production against Supabase.

**Starting point:** `Dockerfile`, `.dockerignore` and `docker-compose.yml` already exist, but they are untracked and out of date.
- The multi-stage Dockerfile (node:22-alpine, `output: 'standalone'`, non-root user) is sound.
- `docker-compose.yml` still starts **MySQL 8** and passes `MYSQL_*` variables. The app now reads `DATABASE_URL`, so this compose setup is currently broken.

**Tech:** Docker multi-stage build, Compose profiles, postgres:17-alpine, and the existing `scripts/db/migrate.mjs`.

## Global constraints
- The repository is public, so no secret has a default value in compose. Use `${VAR:?missing VAR}` so startup fails loudly when a secret is missing.
- Use one image for dev and prod. Only the environment changes between them.
- The production database stays on Supabase. Postgres in compose is for local dev only.
- Migrations run as an explicit one-shot step and never on app start.

## Review focus
1. A missing `JWT_SECRET` or `ENCRYPTION_KEY` must stop startup. It must not fall back to a known value.
2. `NEXT_PUBLIC_APP_URL` is inlined at build time, so a runtime-only value is silently ignored.
3. The standalone output does not include `scripts/` or the `pg` CLI, so a migration inside the app image fails.
4. The Supabase pooler needs TLS. A local Postgres without TLS must still connect.
5. If the container healthcheck hits `/api/health/db` before migrations have run, it fails.

---

### Task 1: Compose uses Postgres instead of MySQL
**Files:** modify `docker-compose.yml`
- Replace the `db` service with `postgres:17-alpine`:
  - Set `POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?}` and `POSTGRES_DB: nutriflow`.
  - Add a volume `nutriflow-pg`.
  - Add a healthcheck `pg_isready -U postgres`.
  - Put it under `profiles: [dev]`.
- App env: `DATABASE_URL: ${DATABASE_URL:-postgres://postgres:${POSTGRES_PASSWORD}@db:5432/nutriflow}`.
- Remove every `MYSQL_*`, `STRIPE_*` (PayPal replaced Stripe) and `GEMINI_API_KEY` line. Add `PAYPAL_CLIENT_ID`, `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_SECRET` and `PAYPAL_MODE`.
- Make `JWT_SECRET` and `ENCRYPTION_KEY` `${VAR:?}`.
- **Check:** `docker compose --profile dev config` fails with "missing JWT_SECRET" when it is unset, and passes when it is set.
- **Check:** `lib/mysql.ts` connects with TLS only when the URL is not on `db`/localhost (Review focus 4). If it doesn't, add `ssl: false` for those hosts.

### Task 2: Migrate as a one-shot service
**Files:** modify `Dockerfile` and `docker-compose.yml`
- Add a stage named `migrate` (`FROM deps`) that copies `scripts/db` and `supabase/migrations`, with `CMD ["node","scripts/db/migrate.mjs"]`.
- Add a compose service `migrate`:
  - `build.target: migrate`
  - `depends_on: db (healthy)`
  - `restart: "no"`
  - In dev, `app` depends on `migrate: service_completed_successfully`.
- **Check:** on an empty volume, `docker compose --profile dev up` creates all 19 tables, and `npm run db:migrate -- --status` reports them as applied.

### Task 3: Build-time public URL and a healthcheck
**Files:** modify `Dockerfile` and `docker-compose.yml`
- In the builder stage, add `ARG NEXT_PUBLIC_APP_URL` and `ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL`. Compose passes it through `build.args`.
- On the runner, add `HEALTHCHECK CMD wget -qO- http://127.0.0.1:3000/api/health/db || exit 1` (BusyBox wget is in alpine) with `start_period: 20s`.
- **Check:** `docker inspect --format '{{.State.Health.Status}}'` reaches `healthy`, and the page's links use the URL passed at build time.

### Task 4: Prod run path and docs
**Files:** create `docker-compose.prod.yml` and modify `docs/ENVIRONMENTS.md`
- `docker-compose.prod.yml` contains only `app`, with `env_file: .env.production.local` and no `db` service. Supabase is the database.
- Document three commands: dev up, prod migrate (`docker compose run --rm migrate` with the prod `DATABASE_URL`), and prod up.
- Commit the three untracked Docker files.
- **Check:** `docker build .` succeeds from a clean clone. Logging in, logging a meal and one coach message work at http://localhost:3000.

### Task 5 (optional): CI image build
- Add a GitHub Actions job that runs `docker build` on pull requests, with no push. It catches Dockerfile breakage early. Skip it if Vercel stays the only deploy target.

## Open decision for you
Where should the container run in production? Vercel does not use the container. It only matters if you deploy to Fly.io, Railway, a VPS or Cloud Run. If Vercel stays the host, Tasks 1–3 still give you a reproducible local environment, and Task 4 can be dropped.
