# AGENTS.md

Instructions for AI coding agents working in this repo. Humans: see `README.md`.

## Project overview

Full-stack TypeScript starter: **Postgres (Docker) + Prisma + Express** backend,
**Vite + React + Tailwind** frontend. Built for a timed "build a feature from
scratch" interview — `main` is intentionally blank of any domain model, so the
first real work in a session is usually agreeing on a feature and adding one.

- `server/` — layered Express API: `routes` → `controllers` → `services` →
  `repositories` → Prisma. Repositories are the only layer that touches
  Prisma directly. Services hold business logic and throw typed errors
  (`NotFoundError`, `ConflictError`, or a new `AppError` subclass). Controllers
  stay thin (parse request, call service, shape response). The central
  `errorHandler` middleware maps thrown errors and `ZodError` to HTTP status.
- `client/` — `hooks/` own fetching + loading/error state + mutations for one
  concern; `components/` are purely presentational (props/callbacks only);
  `App.tsx` is the thin composition root wiring hooks to components.

Full worked example of both patterns (User/Item CRUD): `git show
practice/rehearsal:server/src/services/item.service.ts` and sibling files.

## Adding a new feature

This is the main task during the interview: once a feature is agreed with the
interviewers, build it bottom-up, one layer at a time. Each step is small and
mechanical once the layer below it exists — don't skip or collapse layers to
save time, that's what makes each step fast in the first place.

Backend, in order:

1. `server/prisma/schema.prisma` — add/modify models, fields, relations.
2. `npx prisma migrate dev --name <feature>` — creates and applies the migration.
3. `src/repositories/<feature>.repository.ts` — Prisma calls only.
4. `src/services/<feature>.service.ts` — business logic, throws typed errors.
5. `src/dto/<feature>.dto.ts` — Zod schema for request validation.
6. `src/controllers/<feature>.controller.ts` — parse request, call service, shape response.
7. `src/routes/<feature>.routes.ts`, mounted in `src/routes/index.ts`.

Frontend, in order:

1. `client/src/types/<feature>.ts` — shape matching the API response.
2. `client/src/hooks/use<Feature>.ts` — fetching, loading/error state, mutations.
3. `client/src/components/` — presentational pieces, props/callbacks only.
4. Wire into `App.tsx` last.

Optional: `server/prisma/seed.ts` — add demo data once the model shape is
real, so the UI has something to show without manual entry after every reset.

Write the test for each piece as you add it (see "Implement → test cycle"
below) rather than batching tests at the end.

## Commands

Run from `server/` or `client/` respectively — there is no root-level script
runner.

```bash
npm run dev              # start with hot reload (server: :4000, client: :5173)
npm run build             # type-check + compile/bundle
npm run test               # run the full unit test suite once
npm run lint                # oxlint
```

Server-only:

```bash
npm run prisma:migrate       # create + apply a migration from schema changes
npm run db:reset              # DESTRUCTIVE: drop DB, reapply migrations, reseed
npm run sync                    # prisma generate + db:reset — run after switching
                                  # to a branch with a different schema
```

To run a single test file: `npx vitest run path/to/file.test.ts`.

## Code style

- TypeScript strict mode is on in both packages — don't weaken `tsconfig.json`
  to silence an error; fix the type.
- Validate all external input (request bodies/params/query) with Zod at the
  controller boundary, not deeper in the stack.
- Domain errors are exceptions (`NotFoundError`, etc.), not return codes —
  let them bubble to `errorHandler`, don't catch-and-swallow in
  controllers/services.
- Match existing patterns before introducing a new one. If you're adding a
  second feature, look at how the first one is structured and follow it.

## Testing

Vitest in both packages; React Testing Library for components. The pattern
throughout this repo is to **mock one layer down and test the layer above**:
mock a repository to unit-test a service, mock `client/src/lib/api.ts` to test
a hook or component. Don't reach further down the stack than that in a unit
test (no real DB, no real network) — see `server/src/middleware/
errorHandler.test.ts` and `client/src/hooks/useHealth.test.ts` for the shape.

**Write a test for every new function/hook/component you add**, unless the
user explicitly says not to. If you're fixing a bug, add a test that fails
before your fix and passes after.

## Implement → test cycle

For any non-trivial change:

1. Write (or update) the test(s) for the behavior first, or immediately
   alongside the implementation — don't defer tests to "later."
2. Implement until that test is green.
3. Run `npm run test` and `npm run lint` for the package(s) you touched.
   Don't report a task as done on the strength of reading the code — run it.
4. For anything beyond a trivial change, invoke the `reviewer` subagent
   (`.claude/agents/reviewer.md`) on the diff before declaring done. It only
   flags blocking issues (correctness, major security, unhandled edge
   cases), so a clean pass is fast.

## Definition of done

A task is done when all of the following are true, not when the code merely
looks right:

- [ ] `npm run test` passes in every package you touched
- [ ] `npm run lint` is clean in every package you touched
- [ ] `npm run build` succeeds (catches type errors tests might miss)
- [ ] New/changed behavior has a test covering it
- [ ] Edge cases were considered, not just the happy path (empty input,
      not-found, unauthorized, network/DB failure)
- [ ] The `reviewer` subagent has been run on non-trivial diffs and its
      findings addressed or explicitly dismissed with a reason

## Security & destructive actions

- Never commit `.env` (already gitignored) or print its contents.
- `db:reset` and anything that drops/wipes data is destructive — confirm
  with the user before running it, don't assume.
- The `security-guidance` plugin reviews changes as you make them; treat its
  flags as blocking unless you have a concrete reason to dismiss one.

## Git

- Small, focused commits over one giant one.
- Don't push or force-push without being asked.
- Don't amend a commit that's already been pushed.
