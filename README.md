# AI Interview Starter

A scaffolded full-stack app: **Postgres + Prisma + Express + React (Vite/TS/Tailwind)**,
built as a starting point for a live "build a product from scratch" interview.

`main` is intentionally blank of any domain model — no tables, no CRUD
routes, no business components. It only proves the plumbing works: DB
connection, migrations, layered backend structure, and a frontend that
successfully calls the backend. That's the whole point — you want zero
setup friction once the interview starts and you agree on real features.

There's also a `practice/rehearsal` branch with a fully worked example
(`User` → `Item`, with a status enum, full CRUD, tests) — use it to
rehearse tearing down a domain model and building a new one under time
pressure before the real interview. See "Practicing" below.

## Stack

- **Database**: PostgreSQL 16, via Docker Compose
- **Backend**: Express + TypeScript + Prisma + Zod (validation)
- **Frontend**: Vite + React + TypeScript + Tailwind CSS v4
- **Testing**: Vitest in both packages (+ React Testing Library on the frontend)
- **Linting**: oxlint in both packages (fast, near-zero config)

## Project layout

```
docker-compose.yml   # Postgres service
server/               # Express API — layered like a production service
  prisma/schema.prisma   # no models yet — add them here
  prisma/seed.ts          # no-op until models exist
  src/index.ts             # app entry: middleware, mount apiRouter, error handler
  src/config/env.ts         # centralized env var access
  src/routes/index.ts        # just GET /api/health for now — mount feature routers here
  src/errors/AppError.ts      # NotFoundError, ConflictError, etc.
  src/middleware/               # errorHandler, asyncHandler
  src/lib/prisma.ts               # Prisma client singleton
client/               # Vite React app
  src/App.tsx             # renders Header + ConnectionStatus, nothing else yet
  src/lib/api.ts            # typed fetch client (just getHealth() so far)
  src/hooks/useHealth.ts     # example hook: fetch + loading/error state
  src/components/              # Header, ConnectionStatus
  vite.config.ts                 # dev proxy: /api -> http://localhost:4000
```

Backend pattern to follow once you add a real model: `routes` →
`controllers` → `services` → `repositories` → Prisma. Repositories are the
only layer that calls Prisma directly; services hold business logic and
throw typed errors (`NotFoundError`, `ConflictError`, or add your own
`AppError` subclass); the central `errorHandler` middleware maps those —
and Zod validation errors — to the right HTTP status. Controllers stay
thin. `git show practice/rehearsal:server/src/services/item.service.ts`
(and its sibling files) is a fully worked example of every layer if you
want to see it end to end.

Frontend pattern: a `hooks/` function owns fetching, loading/error state,
and mutations for one concern; `components/` are purely presentational and
only talk to their parent via props/callbacks; `App.tsx` is the only place
that wires a hook's state to a component's props. `useHealth.ts` +
`ConnectionStatus.tsx` are a minimal worked example of this shape — copy
it for the first real feature.

## First-time setup

```bash
# 1. Start Postgres
docker compose up -d

# 2. Backend: install deps
cd server
npm install
cp .env.example .env   # already done in this scaffold, but if you regenerate:

# 3. Frontend: install deps
cd ../client
npm install
```

There's no `prisma migrate dev` step yet because there are no models —
that happens live, once you've defined the schema for whatever you're
building.

## Running (day of / every time)

Open two terminals:

```bash
# Terminal 1 — backend (http://localhost:4000)
cd server && npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client && npm run dev
```

Visit http://localhost:5173 — you should see a "Backend connected" status
line. That's the whole UI right now; the Vite dev server proxies `/api/*`
to the backend, so the frontend never needs to know the backend's
port/CORS story, and you've just proven that proxy works end to end.

Useful extras:

```bash
cd server && npx prisma studio     # browse/edit DB rows in a GUI, once you have models
cd server && npm run db:reset      # wipe the DB back to migrations + seed data, in one shot
cd server && npm run sync          # prisma generate + db:reset — run after switching branches

# in either server/ or client/:
npm run test    # run unit tests once (vitest run)
npm run lint    # run oxlint
```

`db:reset` runs `prisma migrate reset --force`, which drops the schema,
reapplies every migration, and (via `prisma.config.ts`) automatically
reruns `prisma/seed.ts`. Use it any time interview-session data gets messy
and you want a clean slate without restarting Docker.

Note: Prisma refuses to run this command when it detects it's being invoked
by an AI coding agent, and will ask for your explicit consent first — that's
expected, not a bug. It's a real safeguard against an agent nuking a
database on its own initiative; don't reflexively approve it against
anything other than this local dev DB.

**Testing pattern**: `server/src/middleware/errorHandler.test.ts` shows how
to unit-test backend logic in isolation (no DB, no HTTP server — just call
the function with a mocked response). `client/src/hooks/useHealth.test.ts`
mocks `lib/api.ts` to test a hook by itself; `client/src/components/
ConnectionStatus.test.tsx` tests a component via React Testing Library.
Follow the same shape for new features: mock one layer down, test the
layer you're adding.

## Building the real feature during the interview

1. Edit `server/prisma/schema.prisma` — add your models/fields/relations.
2. `npx prisma migrate dev --name init` — creates the first real migration.
3. Add, in order, the matching `repository` (Prisma calls), `service`
   (business logic), `controller` (request/response), `dto` (Zod schema),
   and a `routes/<feature>.routes.ts` mounted in `routes/index.ts` — each
   one is a small, mechanical step once the layer below it exists.
4. On the frontend: add `types/`, a `hooks/use<Feature>.ts` for fetching +
   mutations, then `components/` to render it. Wire it into `App.tsx` last.
5. Write `prisma/seed.ts` demo data once the model shape is real, so the
   UI has something to show without manual data entry every reset.

## Practicing without wrecking this scaffold

Two different situations, two different resets:

**Rehearsing a fake feature build (do this before the real interview)** —
start from the `practice/rehearsal` branch, which already has the worked
`User`/`Item` example to tear out and replace:

```bash
git checkout practice/rehearsal
git checkout -b practice/fake-feature-name   # branch off the branch, keep rehearsal itself clean
cd server && npm run sync   # resync generated client + DB with this branch's schema — see note below
# rip out User/Item, build whatever you agreed to practice, go wild

# when you're done rehearsing:
git checkout main
npm run sync   # main's schema is different too — resync again
git branch -D practice/fake-feature-name
```

**Why the `sync` step**: neither the generated Prisma Client in
`node_modules` nor the running Postgres database is branch-aware — both
just reflect whatever `schema.prisma` was on disk the last time you ran
`prisma generate` / `migrate`. Switching branches changes the schema file
but not those two things, so TypeScript will complain about missing model
properties and the DB won't have the tables the branch's code expects,
until you resync. `npm run sync` (`prisma generate && npm run db:reset`)
does both in one shot — get in the habit of running it right after every
branch switch where the schema differs.

`main` never sees the practice work, so you can repeat this as many times
as you want and always come back to today's clean baseline. This is also
good habit-forming for the interview itself — cut a branch per feature
attempt so you always have something to fall back to.

**Reusing this scaffold as the starting point for a genuinely different
project** (not just practice) — `main` is already blank, so this is just:

```bash
git clone <this-repo> new-project-name
cd new-project-name
docker compose up -d
cd server && npm install && cd ../client && npm install
```

Then follow "Building the real feature" above for the new domain.

## Claude Code plugins & agents

**Recommended plugins** (install once, they're user-scoped and follow you to
any project):

```bash
claude plugin install typescript-lsp@claude-plugins-official
claude plugin install security-guidance@claude-plugins-official
claude plugin install commit-commands@claude-plugins-official
```

- `typescript-lsp` — real TS language server: live type-error diagnostics
  after every edit, plus jump-to-definition/find-references. Requires the
  `typescript-language-server` binary on `$PATH`
  (`npm install -g typescript-language-server typescript`).
- `security-guidance` — reviews each change for common vulnerabilities
  (OWASP-style) as you go and has Claude fix them in the same turn.
- `commit-commands` — adds `/commit-commands:commit` for a clean git
  workflow (stage, message, commit) without hand-rolling it each time.

These three were picked deliberately over heavier options (the official
`code-review`/`pr-review-toolkit` plugins, or third-party 100+ agent
marketplaces like `wshobson/agents`) because they're near-zero context cost
and mostly passive — good fit for a 60-minute clock where you can't afford
plugin overhead eating into build time.

**`reviewer` subagent** (`.claude/agents/reviewer.md`, ships with this repo,
no install needed) — an adversarial reviewer scoped to *blocking* issues
only: correctness bugs, major security holes, unhandled edge cases that
actually break realistic use. It's instructed to ignore style/naming/test-
coverage nitpicks and to stay silent unless it can name a concrete failure
scenario, so it's cheap to invoke right before you declare a feature done —
ask Claude to "use the reviewer subagent on the current diff."

## Interview-day checklist

- [ ] `docker compose up -d` a few minutes before the call starts (image pull is slow cold)
- [ ] Confirm `server` and `client` both boot cleanly (`npm run dev` in each)
- [ ] Confirm http://localhost:5173 loads and shows "Backend connected"
- [ ] Have your AI coding tool authenticated and ready
- [ ] Confirm the recommended plugins are installed (`claude plugin list`) —
      see "Claude Code plugins & agents" above
- [ ] During feature scoping (first 5-10 min): push for 3-5 features that are
      genuinely demo-able in ~40 minutes, with a clear cut line for what's
      "done" (validation, error states, empty states — not just the happy path)
- [ ] Keep committing/checkpointing as you go so you always have a working state to fall back to

## Troubleshooting

- **`prisma migrate dev` can't reach the DB**: make sure `docker compose ps`
  shows `db` as `healthy`, and that `server/.env` `DATABASE_URL` matches
  `docker-compose.yml` credentials (`interview` / `interview` / `interview`).
- **Port already in use**: something else is on 4000 or 5432/5173 — change
  `PORT` in `server/.env` or stop the conflicting process.
