# Rules

Mandatory for every change, human or agent. If a rule blocks you, stop and ask the owner. Do not work around it.

## 1. Simplicity (KISS, YAGNI, Occam)

- Pick the simplest solution that works. Fewer files, fewer wrappers, less indirection.
- Build only what the task needs today. No speculative options, flags or abstractions.
- When two designs solve the problem, pick the one with fewer moving parts.
- Extract shared code only when it is used in two or more places.
- No drive-by refactors. No one-line wrapper components.
- Beginner-friendly: one function, one job. Readable paths over clever ones.

### Consistency and reuse

- **Search before writing.** Check `src/shared/` and [PLAYBOOK §22](./PLAYBOOK.md#22-shared-pieces--use-these-do-not-write-your-own) for an existing hook, component or util.
- **Copy the existing pattern.** The same job is done the same way in every feature. If a pattern does not fit, ask; do not invent a second one.
- **Readable over small.** Never compress code to meet the line limit (no comma expressions, no chained ternaries). Split the file instead.
- **A split must have a reason.** Each new file does one named job. A hook that takes a pile of setters just to move lines out is the wrong split.

## 2. File size

- **Hard limit: 120 lines per source file** (`.ts`, `.tsx`). Split when larger.
- Exempt: shadcn primitives in `src/shared/ui/` (lowercase file names), `*.test.ts`, SQL migrations, docs.
- ESLint `max-lines` is an **error** for `src/`: `bun run lint` fails on a file over 120 lines. The edge function follows the same limit by review. How to split: [PLAYBOOK.md](./PLAYBOOK.md).

## 3. Folders

```
src/
  app/          Router, App shell, route tables (app/routes/)
  services/     All data access (Supabase, Meta, Google Ads), one folder per domain: services/<domain>/
  features/<feature>/
    components/ Presentational UI
    constants/  Static data, enums, config, magic numbers
    hooks/      One concern per hook
    pages/      Route components (compose hooks + components)
    providers/  Context providers (+ a separate *Context.ts for the context/hook)
    types/      types.ts (domain) · components.ts (props)
    utils/      Pure helpers, validation, formatters (no data access)
  shared/       Cross-feature components/, ui/ (shadcn only), hooks/, layouts/, utils/, constants/, types/
```

- Organise by feature, not by type. A feature only gets the subfolders it needs.
- No `models/`, `interfaces/`, `helpers/` or `lib/` folders inside features.

## 4. Naming

- Pages: `Team*Page` / `*ManagementPage`, `Client*Page`. File name matches the export.
- Components: PascalCase. Client-portal mirrors are prefixed `Client`.
- Hooks: `use*`. Query hooks: `use*Query`. Dialog/form hooks: `use*Dialog`.
- Services: `<domain>Service.ts`. Functions start with a verb: `fetch*`, `create*`, `update*`, `delete*`.
- Constants: `SCREAMING_SNAKE` for primitives, camelCase for objects. Types: PascalCase.
- Booleans read as claims: `isActive`, `hasAccess`, `canEdit`.
- Named exports only (except where a library needs a default, e.g. `React.lazy`).

## 5. One source of truth

- Domain types in `types/types.ts`. Prop types (`*Props`) in `types/components.ts`, or a group file (`types/<group>.ts`) once that file passes 120 lines. Constants in `constants/`.
- No types, constants or data calls inside `.tsx` files. No inline `import("…")` types; use `import type`.
- Table names and select strings only in `src/services/db.ts` and `src/services/db/` (`DB.X.TABLE`, `DB.X.SELECT`).
- Roles and permissions only through `src/shared/utils/rbac.ts` (matrix in `shared/constants/roleAccess.ts`, `crmRoleAccess.ts`). Never write `role === "admin"` inline.
- Each fact in the docs is written once. Other docs link to it.

## 6. Data layer

- Every Supabase call lives in `src/services/`. Nothing else imports `supabase`.
- One service function = one job: build query → run → throw on error → map to a domain type.
- No caching or dedupe in services. No realtime, except tasks: `services/tasks/taskRealtimeService.ts` returns a subscribe / unsubscribe pair used by one hook.
- Query hooks load data through `shared/hooks/useFetch` (`useFetch(load, fallback)`, `load` wrapped in `useCallback`).

## 7. SQL (V1)

- SQL as simple as possible. No massive DB operations.
- Prefer flat tables and simple filters over RPCs, complex triggers or audit chains unless unavoidable. Agreed exception, tasks only: transition / reschedule / bulk / add-dependency RPCs and the `task_activity` trigger ([task-management.md](../product/task-management.md#decisions), D13).
- One insert/update/select per service function where possible.
- Schema change → a **new** numbered `supabase/migrations/NNN_<name>.sql` (next after the last file; sequential ids, not timestamps — see [database.md](./database.md)), applied with the Supabase connector or `bun run db:push`. **Never edit an applied migration.**
- No schema, RLS or migration change without the owner's approval.

## 8. UI and UX

- shadcn primitives from `src/shared/ui/`. Team page titles and actions use `PageHeader`.
- Toasts through `showToast(type, message)` (`success | error | info`) for every create/update/delete and API failure.
- Use `ConfirmationModal` (`src/shared/components/ConfirmationModal.tsx`) before sign out, delete/remove, disconnect, discard unsaved work, or any hard-to-undo action.
- Every data view has loading, empty and error states. Layouts work at 375 px.
- Content loading uses phantom-ui skeletons; button, submit, sign-in and route-check loading stays a spinner. `DirectoryTable`, `StatsCards`, `DetailPageLoading` and `TableLoadingState` already include one. Otherwise use `shared/components/skeletons/`, or wrap the real component, filled with placeholder data, in `shared/components/Phantom`. Render `Phantom` only while loading.
- Tabbed views sync the active tab to URL params.
- Motion values come from `shared/constants/pageMotion.ts`. Route transitions use `PageTransitionProvider` + `TransitionLink`. In-page stagger uses `PageContent`. No motion inside presentational components.
- Keep spacing, sizing and typography consistent with [DESIGN.md](./DESIGN.md).

## 9. Functions, state, errors

- Functions under ~30 lines, one job, early returns, nesting at most 3 levels.
- Components stay presentational. Logic goes to hooks; pure logic goes to utils.
- One concern per hook (`useClientsQuery` fetch, `useClientDialog` form + mutations, `useClientsManagement` composes).
- Dialogs take a `values` object and an `onFieldChange` callback.
- Never mutate state or props. Return new objects.
- Named constants instead of magic numbers.
- Never swallow errors. Services throw; hooks catch and show a toast or an error state.
- No `console.log` in committed code.

## 10. TypeScript

- `strict` mode. **No `any`.** Use `unknown` and narrow it.
- No `@ts-ignore`. `@ts-expect-error` and `eslint-disable` only with a one-line reason.
- `import type` for type-only imports. `@/` alias for imports across folders.
- Validate external data (API responses, URL params, file content) at the boundary.

## 11. Security and scope

- No secrets in source or docs. Keys go in `config.php`; only `public-config.php` may send values to the browser, and only public ones.
- Never commit `.env*` or `scripts/php/config.php` (the one key file; gitignored).
- Validate all user input. Show friendly errors; never leak internals.
- Preserve all existing behaviour. No new features during a refactor.
- Ask the owner before any change to behaviour, data, auth, RLS or integrations.
- Details: [SECURITY.md](./SECURITY.md).

## 12. Workflow

- One phase or task at a time. Stop for owner review after each.
- Never mark work done without running the checks below and seeing them pass.
- Update the docs that the change touches in the same change.
- Track work in [TASKS.md](./TASKS.md). Commit and push only when the owner asks. **A push to `main` deploys to the live site**, and the repository is public.

Checks (all must pass):

```bash
bun run lint
bunx tsc -p tsconfig.app.json --noEmit
bun test
bun run build
```

Lint must report 0 problems. The recipes are in [PLAYBOOK.md](./PLAYBOOK.md).
