# Agent guidelines — Digi Carotene

Team + client portal for a digital marketing agency. Read [ARCHITECTURE.md](docs/engineering/ARCHITECTURE.md) for architecture (layers, services, data flow), [RULES.md](docs/engineering/RULES.md) for the full rules, and [DESIGN.md](docs/engineering/DESIGN.md) for UI building blocks and card / table / tab patterns. This file is the rulebook for making changes.

## Code style (V1)

- **Least code, more output** — prefer the smallest change that solves the problem. Fewer files, fewer wrappers, less indirection. Reach for shared constants/utils only when something is reused twice or more.
- **Beginner-friendly** — one function, one job. Readable paths over clever abstractions.
- **Maintainable & modular** — clear folder structure (`features/`, `services/`, `shared/`). DRY where it actually removes duplication, not preemptively.
- **Handle V1 edge cases** without over-engineering.
- Portal motion: values in `shared/constants/pageMotion.ts`. Route transitions via `PageTransitionProvider` + `TransitionLink`. In-page section stagger via `PageContent` (`shared/components/PageContent.tsx`). No motion inside presentational components (e.g. stat cards).

## Where code goes

```
src/
  app/         Router, App shell
  services/    API layer: Supabase client + all data calls
  features/<feature>/
    components/ Presentational UI
    constants/  Static data, enums, config, magic numbers
    hooks/      One concern per hook
    pages/      Route components (compose hooks + components)
    providers/  Context providers (+ a separate *Context.ts for the context/hook)
    types/      types.ts (domain) · components.ts (props)
    utils/      Pure helpers, validation, formatters (no Supabase)
  shared/       Cross-feature ui/, layouts/, utils/, hooks/
```

- Domain types → `types/types.ts`. Prop types (`*Props`) → `types/components.ts`. Constants → `constants/`.
- No types/constants/data calls inside `.tsx` files.

## Services (data layer)

- Every Supabase call lives in `src/services/`; nothing else imports `supabase`.
- Add tables to `db.ts` (`DB.X.TABLE`, `DB.X.SELECT`) — no inline table names.
- One function = one job: query → run → throw on error → map to a domain type. No caching/dedupe/realtime.
- Query hooks load data via `shared/hooks/useFetch`.

## Components & hooks

- Keep components presentational; move logic to hooks/utils.
- One concern per hook (`useClientsQuery` fetch, `useClientDialog` form+mutations, `useClientsManagement` composes).
- **Max 120 lines per source file** (ESLint `max-lines` error; shadcn `src/shared/ui` primitives and tests exempt). Prefer named exports.
- Dialogs: pass a `values` object + `onFieldChange`; destructive actions use `ConfirmationModal` (see **UI & UX**).

## UI & UX

- shadcn UI from `src/shared/ui/`. `PageHeader` for team page titles/actions. Lists use `DirectoryTable`, headline numbers `StatsCards`, section tabs `UnderlineTabs` (see DESIGN.md before building a new list, strip or tab bar).
- Toasts via `showToast(type, message)` (`success | error | info`) for create/update/delete and API success/failure.
- **Confirmation modals** — use `ConfirmationModal` (`shared/components/ConfirmationModal.tsx`) before any important or irreversible user action: sign out, delete/remove, disconnect accounts, discard unsaved work, and other destructive or hard-to-undo operations. Do not run the action on the first click alone.
- Keep spacing, sizing, and typography consistent. Tabbed views sync the active tab to URL params.

## Naming

- Pages: `Team*Page` / `*ManagementPage`, `Client*Page`; file name matches the export.
- Components: PascalCase; prefix client-portal mirrors with `Client`.
- Constants: `SCREAMING_SNAKE` (primitives), camelCase (objects). Types: PascalCase.

## Supabase & migrations

- New migration → `bun run db:new <name>` (creates `supabase/migrations/<timestamp>_<name>.sql`), write plain SQL, apply with `bun run db:push`. **Never edit an applied migration** — add a new one.
- `scripts/migrations/` (001–111) is the archive applied by hand before the CLI; never add files there.
- Schema/RLS live in `docs/` (start at [docs/README.md](docs/README.md), [docs/engineering/database.md](docs/engineering/database.md)). Keep backend V1 simple.

### Must follow — V1 SQL

- **SQL queries as simple as possible.** No massive DB operations.
- **Beginner-friendly V1.** Prefer flat tables + simple filters over RPCs, complex triggers, or audit/activity chains unless unavoidable.
- One insert/update/select per service function when you can. Avoid multi-step SQL that is hard to read or debug.

## Don't

- Call `supabase` outside `src/services/`; add `models/` or `interfaces/` folders.
- Bury types/constants in `.tsx`; use default exports where a named export is expected.
- Do drive-by refactors or one-line wrapper components.

## Before finishing

1. Types in `types/`, constants in `constants/`, data calls in `services/`.
2. Router, nav, and imports updated for new routes.
3. Schema change → new `supabase/migrations/*.sql` via `bun run db:new`.
4. Important mutations show `showToast`.
5. `bun run lint`, `bunx tsc -p tsconfig.app.json --noEmit`, `bun test` and `bun run build` pass.
6. Docs the change touches are updated (and [TASKS.md](docs/engineering/TASKS.md) if project status changed).
