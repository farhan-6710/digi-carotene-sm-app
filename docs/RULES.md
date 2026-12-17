# Rules

For every change. If a rule blocks you, stop and ask the owner.

## Code

- **Simple first.** The simplest clear, correct, production-ready solution a beginner can read. Add abstractions, helpers, custom hooks, layers or dependencies only when something needs them. Repetition is fine when it reads better.
- **Browser first.** Logic lives in the React app. An edge function exists only to hide a key, and does nothing else. Do not add server code for anything the browser can do.
- **Small files.** Source files stay under 120 lines, split by real responsibility. Generated `src/shared/ui/` and tests are exempt. Never compress code to fit.
- **Predictable structure.** `src/features/<feature>/{components,constants,hooks,pages,providers,types,utils}`, shared code in `src/shared/`, every external call in `src/services/<domain>/`.
- **Components stay presentational.** Logic in hooks, pure logic in utils. No types, constants or data calls in `.tsx`. No barrel files. Named exports only.
- **Reuse.** Check [DESIGN.md](./DESIGN.md) and [ARCHITECTURE.md](./ARCHITECTURE.md#use-these-before-writing-your-own) before writing a hook or component. Copy the existing pattern.
- **One source of truth.** Brand from `brand_manifest.ts`, routes from constants, styling from CSS tokens, table names and selects from `services/db/`, roles from `shared/utils/rbac.ts`. Keys: [README](../README.md#keys); secrets never reach the browser.
- **Strict types.** No `any`. Typed props, returns and API responses. Validate external data at the boundary.
- **Errors.** Services throw; hooks catch and show a toast or error state. No `console.log`.

## UI

- Mobile-first (375 px), light and dark, shadcn/ui throughout, accessible, respects reduced motion.
- Handle loading, empty, error and disabled states. `showToast` for writes; `ConfirmationModal` before anything destructive.

## Safety and scope

- Sensitive actions are authorized on the server (RLS or RPC) by user id and role, never by email or UI alone. Rules: [SECURITY.md](./SECURITY.md).
- Auth sessions use Supabase's default storage, `localStorage` ([why](./ARCHITECTURE.md#decisions)). Keep it that way.
- Build only what [PRD.md](./PRD.md) covers. No drive-by refactors. Keep behaviour unchanged in a refactor.
- Ask before schema, RLS, auth or integration changes, and check the impact before anything destructive.
- Commit and push only when asked. A push to `main` deploys the live site ([DEPLOY.md](./DEPLOY.md)), and the repo is public.

## Done means verified

`bun run lint`, `bun run typecheck`, `bun test` and `bun run build` pass, you have seen the actual result, and docs and [TASKS.md](./TASKS.md) match the code. Each fact lives in one doc; link to it instead of repeating it.
