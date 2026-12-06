<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ pnpm install
```

## Run Redis locally

Start Redis from the `backend` directory:

```bash
docker compose -f docker-compose.redis.yml up -d
```

Check that Redis is ready:

```bash
docker compose -f docker-compose.redis.yml exec redis redis-cli ping
```

The expected response is `PONG`. A backend running on your computer can reach
Redis at `localhost:6379`. Redis data is stored in the `redis_data` Docker
volume and survives container restarts.

Stop Redis when you are done:

```bash
docker compose -f docker-compose.redis.yml stop
```

This starts Redis only. Start the backend separately with `pnpm run start:dev`.
The backend configuration defaults to `REDIS_HOST=localhost` and
`REDIS_PORT=6379`. Override these environment variables when Redis runs at a
different address. On startup, NestJS connects to Redis and checks the
connection with `PING`; Redis should be running before you start the backend.

For the upcoming AI task breakdown feature, set `GEMINI_API_KEY` in your local
`backend/.env` file and in your deployment platform's secret environment
settings. Keep this key private and out of source control. It is optional until
the AI feature is enabled.

The injectable `RedisService` provides basic string operations: `set(key,
value, ttlSeconds?)` stores a value and optionally expires it after the given
number of seconds, `get(key)` returns the value or `null` if it is missing, and
`delete(key)` removes the key and returns the number of keys deleted.

The task service demonstrates caching: each user's default first page of tasks
is cached for 60 seconds. Filtered or paginated requests go directly to the
database. Creating, updating, deleting, or restoring a task clears that user's
cached default list.

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Database migrations and seed data

Create and review migrations during development, then commit the generated
`prisma/migrations` directory:

```bash
pnpm exec prisma migrate dev --name describe_your_change
```

Apply committed migrations to an existing database with:

```bash
pnpm db:migrate:deploy
```

The Docker entrypoint runs `prisma migrate deploy` before starting the API. The
container therefore needs a reachable `DATABASE_URL`; startup stops if a
migration fails. Back up production databases before deploying schema changes.

Seeding is an explicit, repeatable operation and does not run automatically in
Docker or production startup. Set `SEED_USER_EMAIL` and `SEED_USER_PASSWORD`
(at least 6 characters) in the environment, then run:

```bash
pnpm db:seed
```

The seed creates the configured user with a bcrypt-hashed password if that
email does not already exist, then ensures three sample tasks exist for that
user. Re-running it does not duplicate the user or sample tasks and does not
change an existing user's password. Keep seed credentials out of source
control.

## Production frontend and API URLs

The frontend reads its API origin from `VITE_API_URL` at build time. For local
development it defaults to `http://localhost:3000`; for a deployed frontend,
set it to the backend's public HTTPS origin before building.

The backend uses `FRONTEND_URL` as its single allowed CORS origin and requires
it in production. Set it to the deployed frontend's origin only (scheme and
host, no path), for example `https://app.example.com`. CORS credentials remain
enabled for the authentication cookies.

Because the app uses `SameSite=Lax` cookies, host the frontend and API on the
same site, such as `app.example.com` and `api.example.com`, and serve both over
HTTPS in production. Configure `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL`
as runtime environment variables; do not bake them into the image. The Docker
Compose service reads these values from the backend `.env` file.
