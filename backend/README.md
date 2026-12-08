# Task Manager API

NestJS REST API for the Task Manager application. PostgreSQL and Prisma persist
application data; Redis caches the default task list; scheduled reminders and
optional Gemini-powered task breakdowns are provided by the API.

## Requirements

- Node.js 22+
- pnpm
- PostgreSQL
- Docker Compose for local Redis or the containerized deployment

## Local development

Run these commands from the `backend` directory:

```bash
pnpm install
cp .env.example .env
```

Set `DATABASE_URL` in `.env` to a running PostgreSQL database. PostgreSQL is
not included in the development Redis Compose file.

Start Redis for a backend running directly on your machine:

```bash
docker compose -f docker-compose.redis.yml up -d
docker compose -f docker-compose.redis.yml exec redis redis-cli ping
```

The expected response is `PONG`. Apply the checked-in migrations and start the
API:

```bash
pnpm exec prisma migrate deploy
pnpm run start:dev
```

The API listens on port `3000` by default. OpenAPI documentation is available
at `http://localhost:3000/api`; the health endpoint is `GET /health`.

## Configuration

Set these variables in `backend/.env` for local development and in your
deployment environment or secret manager for production. Never commit real
secrets.

| Variable | Required | Default / purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL |
| `JWT_SECRET` | Yes | Signs authentication tokens; at least 32 characters in production |
| `FRONTEND_URL` | Production | Allowed frontend origin, such as `https://app.example.com`; no path |
| `NODE_ENV` | No | Defaults to `development`; set to `production` for deployment |
| `PORT` | No | Defaults to `3000`; the Docker image health check expects port `3000` |
| `REDIS_HOST` | No | Defaults to `localhost`; container deployment connects to Compose service `redis` |
| `REDIS_PORT` | No | Defaults to `6379` |
| `GEMINI_API_KEY` | No | Enables AI task suggestions; keep this key on the backend |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite` |

`FRONTEND_URL` must exactly match the browser origin: `localhost` and
`127.0.0.1` are different origins. In production, serve the frontend and API
over HTTPS and keep them on the same site so authentication cookies work as
intended.

## Container deployment

The Docker Compose stack builds the API image and starts a private Redis
service. PostgreSQL remains external and must be reachable from the backend
container. The container entrypoint applies committed Prisma migrations before
starting the API.

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL` to deployment values.
   Set `GEMINI_API_KEY` if AI suggestions should be enabled.
3. Start the stack:

   ```bash
   docker compose up --build -d
   ```

4. Check the API and logs:

   ```bash
   curl http://localhost:3000/health
   docker compose logs -f backend
   ```

Redis is used as a cache, so its cached values can be recreated if the service
restarts. When deploying outside this Compose stack, configure `REDIS_HOST`
and `REDIS_PORT` to point to a reachable Redis service. Back up PostgreSQL
before applying production migrations.

## Database operations

Create a migration during development, review it, and commit the generated
`prisma/migrations` files:

```bash
pnpm exec prisma migrate dev --name describe_your_change
```

Apply committed migrations to an existing database:

```bash
pnpm db:migrate:deploy
```

Seeding is explicit and should not run automatically in production. Set
`SEED_USER_EMAIL` and `SEED_USER_PASSWORD`, then run:

```bash
pnpm db:seed
```

The seed creates a demo user and sample tasks. Do not use demo credentials in
production.

## Quality checks

```bash
pnpm run build
pnpm exec eslint "src/**/*.ts"
```

CI runs lint and build checks and builds the backend Docker image. Automated
backend test scripts are not currently configured. See the
[frontend README](../frontend/README.md) for frontend setup.
