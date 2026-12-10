# Digi Carotene

Team + client portal for a digital marketing agency. React 19 + Vite + TypeScript + Supabase; no server code. Docs index: [docs/README.md](docs/README.md). Full rules: [RULES.md](docs/engineering/RULES.md). Reusable pieces: [PLAYBOOK.md](docs/engineering/PLAYBOOK.md). UI patterns: [DESIGN.md](docs/engineering/DESIGN.md). Status: [TASKS.md](docs/engineering/TASKS.md).

## How to write code

- Smallest change that works. Fewer files, fewer wrappers. Extract shared code only when used twice or more. No drive-by refactors.
- One function, one job. Components stay presentational; logic in hooks, pure logic in utils.
- **Max 120 lines per source file** (ESLint error; shadcn `src/shared/ui/` and tests exempt). Named exports only.
- Search `src/shared/` and PLAYBOOK §22 before writing a hook or component. Copy the existing pattern; do not invent a second one.

## Where code goes

```
src/app/            router, route tables
src/services/<domain>/   every Supabase / Meta / Google call (nothing else imports supabase)
src/features/<feature>/  components/ constants/ hooks/ pages/ providers/ types/ utils/
src/shared/         cross-feature components/, ui/ (shadcn only), hooks/, utils/, constants/, types/
```

- No types, constants or data calls in `.tsx`. Domain types → `types/types.ts`, props → `types/components.ts`, constants → `constants/`.
- Table names and selects only in `services/db/` (`DB.X.TABLE`, `DB.X.SELECT`). Query hooks use `shared/hooks/useFetch`.

## UI

- Lists `DirectoryTable`, headline numbers `StatsCards`, section tabs `UnderlineTabs`, page titles `PageHeader`.
- `showToast` for every create/update/delete and failure. `ConfirmationModal` before anything destructive or hard to undo.
- Loading / empty / error states on every data view; works at 375 px. Tabs sync to URL params.

## Database

- Change → next number in `supabase/migrations/` (`113_<name>.sql`, …; sequential, not timestamps), plain simple SQL, applied with the Supabase connector (`apply_migration`) or `bun run db:push` (project ref in [docs/engineering/database.md](docs/engineering/database.md)). Never edit an applied migration. `scripts/migrations/` is a read-only archive.
- No schema, RLS or migration change without the owner's approval.

## Before finishing

1. `bun run lint` (0 problems), `bunx tsc -p tsconfig.app.json --noEmit`, `bun test`, `bun run build` all pass.
2. Docs the change touches are updated (TASKS.md if status changed).
3. Commit / push only when the owner asks. **A push to `main` deploys the live site**; the repo is public, so no secrets.
