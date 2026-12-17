# Architecture

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19, React Router 7, Tailwind 4, shadcn/ui (Radix), Framer Motion, Recharts |
| Language, build | TypeScript (strict), Vite 8, Bun (packages and tests) |
| Backend | Supabase: Postgres, Auth, Storage, Realtime, RLS ([DATABASE.md](./DATABASE.md)). No Node API |
| Edge functions | `supabase/functions/assistant` (Deno, Gemini): the Growth assistant. `supabase/functions/growth-proxy`: Meta and Google calls with the agency tokens |
| PHP | One file, `scripts/php/public-config.php`, serves the public Supabase values |
| Crons, email | None |
| Growth sync | In the browser, through `growth-proxy` ([GROWTH.md](./GROWTH.md)) |
| Hosting | Static build on Hostinger ([DEPLOY.md](./DEPLOY.md)) |

## Layers

`page → hook → service → Supabase / Meta / Google`, with presentational components under the page.

- `services/supabaseClient.ts` is the single client. Only `services/` imports it.
- One service function does one job: query, run, throw on error, map to a domain type. No caching.
- `services/db.ts` merges the table and select maps in `services/db/` (`DB.X.TABLE`, `DB.X.SELECT`).
- Services are one folder per domain, one level deep. A service belongs to the domain that owns its table.
- A large service splits into siblings: `<domain><Part>Service.ts`.
- Query hooks use `shared/hooks/useFetch`. Realtime exists for tasks only (`taskRealtimeService.ts`).
- A large provider splits into `providers/<x>Context.ts` (context and hook) and `<X>Provider.tsx`.
- Prop types live in `types/components.ts`, domain types in `types/types.ts`.
- Imports across folders use `@/`. Exception: `shared/constants/brand.ts` re-exports the root brand manifest.
- Edge functions: Deno-only code stays in `index.ts` (and the assistant's `gemini.ts`); pure logic stays testable with `bun test`.

## Routing

- `main.tsx` → `app/App.tsx` → `app/router.tsx`, which only joins the tables in `app/routes/`.
- Growth routes are shared by both portals. Keep route order.
- Guards `TeamRoute`, `ClientRoute`, `UserRoute` redirect by `profiles.role` ([SECURITY.md](./SECURITY.md)).
- Portal base paths: `shared/constants/routes.ts`. Layouts: `shared/layouts/`.

| Portal | Base path | Code |
|--------|-----------|------|
| Public and auth | `/`, `/about`, `/auth` | `features/public`, `features/auth` |
| Team | `/team-portal/*` | most features; shell in `team-portal-shell` |
| Client | `/client-portal/*` | `client-portal` plus shared pages; shell in `client-portal-shell` |
| Pending user | `/user-portal` | `user-portal` |
| Share links | `/share/project/:token`, `/share/plan/:token` | `share` |

## Features

| Folder | What |
|--------|------|
| `auth`, `account`, `settings`, `public`, `share`, `user-portal` | sign in, profile, preferences, public pages |
| `team-dashboard`, `analytics`, `reports`, `notifications` | team overview and inbox |
| `clients-management`, `team-management` | clients, roster |
| `sm-projects`, `dev-projects`, `other-projects` | projects |
| `posts-management`, `post-approvals` | posting calendar, backdated approvals |
| `production-planner`, `shoot-bookings` | shoot plans, booking slots |
| `tasks-management`, `chat` | tasks, task and project chat |
| `growth-and-analytics` | Meta and Google dashboards, learning, reports, assistant |
| `crm` | Sales CRM |

## Shared hooks and utils

UI components are listed in [DESIGN.md](./DESIGN.md).

| Need | Use |
|------|-----|
| Add / edit / delete dialog state | `shared/hooks/useFormDialogState`; validate before `runSave` |
| Confirm inside a dialog | `shared/hooks/useDialogConfirm` |
| One async action with busy, error and toast | `shared/hooks/useAsyncAction` |
| Load data | `shared/hooks/useFetch` |
| Filter, tab or sort in the URL | `shared/hooks/useUrlParam` |
| Reload on app-wide "updated" events | `shared/hooks/useWindowEvents` |
| Bulk select in a table | `useBulkSelectColumns`, `useDirectoryBulkSelection`, `useDirectoryBulkDelete` |
| Action result toast | `showActionToast` in `shared/utils/showToast` |
| Parser success or error | `Result<T>` in `shared/types/result` |
| Supabase relation, error text, URL without scheme | `shared/utils/pickRelation`, `errorMessage`, `externalUrl` |
| Multi-step save | pure planner in `utils/` returns `Result<Step[]>`, a service runs it |
| Chat thread | `features/chat/hooks/useChatThread` |
| Task lifecycle action | `tasks-management/hooks/useTransitionFlow` |
| Quick add parsing | `tasks-management/utils/quickAddParser` |
| Growth date range on a query | `services/growth/applyMetricDateRange` |
| Growth backfill progress | `growth-and-analytics/hooks/shared/useBackfillModal` |
| Growth shared controls and detail pages | `growth-and-analytics/components/shared`, `components/detail` |

## Brand

`brand_manifest.ts` at the root holds all brand values. App code imports `BRAND` from `@/shared/constants/brand`. `vite.config.ts` injects the SEO title and description into `index.html`. Routes and storage keys do not come from the manifest. The assistant edge function receives the brand and assistant names with each request.

Flows for sign in and access: [SECURITY.md](./SECURITY.md).
