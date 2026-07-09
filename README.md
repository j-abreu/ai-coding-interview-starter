# AI Interview Starter

A scaffolded full-stack app: **Postgres + Prisma + Express + React (Vite/TS/Tailwind)**,
built as a starting point for a live "build a product from scratch" interview.

The current domain model (`User` → `Item`, with a status enum) is a placeholder —
it exists to prove the DB, migrations, API, and frontend all talk to each other
correctly. Delete/rename/extend it once you and the interviewers agree on the
actual 3-5 features to build.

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
  prisma/schema.prisma   # data model (User, Item, ItemStatus enum)
  prisma/seed.ts         # demo data
  src/index.ts            # app entry: middleware, mount apiRouter, error handler
  src/config/env.ts        # centralized env var access
  src/routes/               # Express Router: path -> controller wiring
  src/controllers/           # parse request, call service, shape response
  src/services/               # business logic, domain error translation
  src/repositories/            # the only layer that talks to Prisma directly
  src/dto/                      # zod schemas (validation + inferred types)
  src/errors/AppError.ts         # NotFoundError, ConflictError, etc.
  src/middleware/                 # errorHandler, asyncHandler
  src/lib/prisma.ts                # Prisma client singleton
client/               # Vite React app
  src/App.tsx             # thin composition root: wires hooks to components
  src/types/item.ts        # shared domain types (Item, Owner, ItemStatus)
  src/lib/api.ts            # typed fetch client
  src/hooks/                 # useItems, useUsers — data fetching + mutations
  src/components/              # presentational, no data fetching of their own
  vite.config.ts             # dev proxy: /api -> http://localhost:4000
```

Backend request flow: `routes` → `controllers` → `services` → `repositories`
→ Prisma. Services throw typed errors (`NotFoundError`, `ConflictError`);
the central `errorHandler` middleware maps those — and Zod validation
errors — to the right HTTP status. Controllers stay thin and never touch
Prisma directly, so swapping the ORM or adding caching only touches
`repositories/`.

Frontend data flow: `hooks/` own fetching, loading/error state, and
mutations; `components/` only receive props and call callbacks — no
component reaches into `lib/api.ts` directly. `App.tsx` is the only place
that wires a hook's state to a component's props.

## First-time setup

```bash
# 1. Start Postgres
docker compose up -d

# 2. Backend: install deps, create schema, seed demo data
cd server
npm install
cp .env.example .env   # already done in this scaffold, but if you regenerate:
npx prisma migrate dev --name init
npm run seed

# 3. Frontend: install deps
cd ../client
npm install
```

## Running (day of / every time)

Open two terminals:

```bash
# Terminal 1 — backend (http://localhost:4000)
cd server && npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client && npm run dev
```

Visit http://localhost:5173 — you should see three seeded items with a create
form and per-item status/delete controls. The Vite dev server proxies `/api/*`
to the backend, so the frontend never needs to know the backend's port/CORS story.

Useful extras:

```bash
cd server && npx prisma studio     # browse/edit DB rows in a GUI

# in either server/ or client/:
npm run test    # run unit tests once (vitest run)
npm run lint    # run oxlint
```

**Testing pattern**: `server/src/services/item.service.test.ts` mocks the
repository layer to unit-test business logic without touching the real DB.
`client/src/hooks/useItems.test.ts` mocks `lib/api.ts` to test a hook in
isolation; `client/src/components/ItemForm.test.tsx` tests a presentational
component via React Testing Library. Follow the same shape for new features:
mock one layer down, test the layer you're adding.

## Extending the data model during the interview

1. Edit `server/prisma/schema.prisma` (add models/fields/relations).
2. `npx prisma migrate dev --name <description>` — creates + applies a migration.
3. Prisma Client types regenerate automatically. Add/update the matching
   `repository` (Prisma calls), `service` (business logic), `controller`
   (request/response), `dto` (Zod schema), and `routes` entry — in that order,
   each one is a small, mechanical step once the layer below it exists.
4. On the frontend: update `types/`, add/adjust the relevant `hooks/`
   fetch + mutation calls, then update or add `components/` to render the
   new shape. `App.tsx` only needs to change if a new top-level section
   is being added.

## Interview-day checklist

- [ ] `docker compose up -d` a few minutes before the call starts (image pull is slow cold)
- [ ] Confirm `server` and `client` both boot cleanly (`npm run dev` in each)
- [ ] Confirm http://localhost:5173 loads and shows seeded items
- [ ] Have your AI coding tool authenticated and ready
- [ ] During feature scoping (first 5-10 min): push for 3-5 features that are
      genuinely demo-able in ~40 minutes, with a clear cut line for what's
      "done" (validation, error states, empty states — not just the happy path)
- [ ] Decide early whether new features replace or extend the User/Item model
- [ ] Keep committing/checkpointing as you go so you always have a working state to fall back to

## Troubleshooting

- **`prisma migrate dev` can't reach the DB**: make sure `docker compose ps`
  shows `db` as `healthy`, and that `server/.env` `DATABASE_URL` matches
  `docker-compose.yml` credentials (`interview` / `interview` / `interview`).
- **Port already in use**: something else is on 4000 or 5432/5173 — change
  `PORT` in `server/.env` or stop the conflicting process.
