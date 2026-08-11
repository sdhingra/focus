# Focus — Habit Tracker

A small habit-tracking app: daily check-off, streaks, stats/charts, email reminders,
and multi-user login. Built to run locally today via Docker Compose, and to deploy
to AWS later with no rewrite — only environment variables change.

**Stack:** Next.js (App Router) + TypeScript, PostgreSQL + Prisma, Auth.js
(credentials login), Tailwind CSS, Recharts, Nodemailer.

## Local development (fast iteration)

Run just the database and mail-catcher in Docker, and run Next.js directly on your
machine for hot reload:

```bash
cp .env.example .env
# edit .env if you want, defaults match docker-compose

docker compose up -d db mailhog
npm install
npx prisma migrate dev --name init
npm run dev
```

Visit http://localhost:3000, register an account, and start adding habits.
Reminder emails sent via `npm run reminders:send` (or the worker, below) land in
Mailhog's web UI at http://localhost:8025 — nothing is sent to real inboxes locally.

To run the reminder sweep manually once:

```bash
npm run reminders:send
```

To run it continuously (checks every 60s, like the production worker):

```bash
npm run worker
```

## Full stack via Docker Compose (production-like)

This builds the same image that would run in AWS and runs the whole stack —
app, worker, Postgres, Mailhog — in containers:

```bash
cp .env.example .env
docker compose up --build -d

# apply the database schema (first run, and after any schema change)
docker compose run --rm worker npx prisma migrate deploy
```

The app is at http://localhost:3000, Mailhog UI at http://localhost:8025.

Migrations are applied as a separate, explicit step (not automatically on
container boot) — this is the same pattern you want in production, where you
don't want every replica racing to run migrations on startup.

## Project layout

- `app/` — Next.js App Router pages. `(auth)` = login/register, `(dashboard)` =
  habits/stats/reminders (protected by `middleware.ts`).
- `actions/` — Server Actions (mutations): create/check-in habits, manage reminders,
  register a user.
- `lib/` — shared logic: Prisma client, Auth.js config, streak calculation
  (`lib/streaks.ts`), date helpers, mailer.
- `prisma/schema.prisma` — data model (`User`, `Habit`, `HabitLog`, `Reminder`).
- `scripts/send-reminders.ts` — one-shot reminder sweep (used by `worker.ts` and
  directly runnable for testing/cron).
- `scripts/worker.ts` — long-running loop that calls the sweep every 60s; this is
  the `worker` Docker Compose service / the thing you'd schedule in AWS.

## Deploying to AWS

The app is 12-factor (all config via env vars, no local disk state, Postgres is the
only stateful dependency), so the exact same Docker image built by the `Dockerfile`
here runs unchanged in AWS. Suggested path:

| Local piece | AWS equivalent |
|---|---|
| `app` container | **App Runner** (simplest) or **ECS Fargate service** — deploy the `runner` target of the `Dockerfile` |
| `db` (Postgres container) | **RDS for PostgreSQL** — just point `DATABASE_URL` at it |
| `mailhog` | **SES** — SMTP interface, so only `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` change, no code changes |
| `worker` container | **ECS Fargate scheduled task** (or Lambda) triggered by **EventBridge Scheduler** every minute, running the `worker` target's `npx tsx scripts/send-reminders.ts` (the one-shot sweep, not the infinite loop, since the schedule itself provides the cadence) |
| `.env` values | **Secrets Manager** / **Parameter Store**, injected as task/service env vars |

Steps, roughly:

1. Push the image to **ECR** (`docker build --target runner` for the app,
   `--target worker` for the scheduled task).
2. Create an **RDS Postgres** instance; run `npx prisma migrate deploy` against it
   once (e.g. via an ECS one-off task or `docker compose run` pointed at the RDS URL)
   as part of each deploy.
3. Deploy the `runner` image to **App Runner** or **ECS Fargate**, with
   `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (your real domain), and
   `SMTP_*` (SES) set as environment variables/secrets.
4. Verify your sending domain in **SES**, create SMTP credentials, and set those as
   the worker/app's `SMTP_*` values.
5. Create an **EventBridge Scheduler** rule (every 1 minute) that runs the `worker`
   image as a one-off **ECS Fargate task** executing
   `npx tsx scripts/send-reminders.ts`.
6. Put the app behind **CloudFront** if you want a CDN/custom domain in front of
   App Runner/ALB.

None of this infrastructure is provisioned by this repo (no Terraform/CDK included) —
it's kept as a manual/documented path so you can choose your preferred IaC tool
later without the app itself needing to change.

## Notes on the data model

- Streaks (`lib/streaks.ts`) are **computed on read** from `HabitLog` rows rather
  than stored, so they can never drift out of sync with the underlying check-ins.
- A habit's `frequencyDays` (e.g. Mon/Wed/Fri) controls which days count toward its
  streak and its stats — days it isn't scheduled on are simply skipped, not treated
  as misses.
- Reminder times are stored as `HH:MM` in the owning user's `timezone` (IANA name,
  e.g. `America/New_York`); the sweep script uses `Intl.DateTimeFormat` to convert
  the current instant into that timezone before matching, so no extra timezone
  library is needed. `User.timezone` defaults to `"UTC"` and there's no UI to change
  it yet — update it directly in the database (or add a settings field) if you're in
  another timezone.
