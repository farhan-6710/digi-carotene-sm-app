# Architecture

How the app is built. Rules for changing it: [RULES.md](./RULES.md).

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19, React Router 7, Tailwind 4, shadcn/ui (Radix), Framer Motion, Recharts |
| Language | TypeScript (strict) |
| Build | Vite 8, Bun (package manager + test runner) |
| Backend | Supabase: Postgres, Auth, RLS. No custom Node API. |
| Edge function | `supabase/functions/assistant` (Deno, Gemini) for the Growth assistant |
| Crons / email | PHP 8.2 on Hostinger (`scripts/php/`), Resend |
| Growth sync | Browser TypeScript: Meta Graph API + Google Ads REST ([growth-integrations.md](./growth-integrations.md)) |
| Hosting | Static `dist/` on Hostinger via GitHub Actions FTP ([deploy.md](./deploy.md)) |

## Layers

Data flows one way. Each layer has one job.

```
page → hook → service → Supabase / Meta / Google / PHP
  └ component (presentational)
```

| Layer | Where | Job |
|-------|-------|-----|
| Pages | `src/features/*/pages` | Compose hooks + components. No business logic. |
| Components | `src/features/*/components` | Props in, UI out. |
| Hooks | `src/features/*/hooks` | State, effects and actions for one concern. |
| Services | `src/services/<domain>/` | Every external call. Only place that imports `supabase`. |
| Utils | `features/*/utils`, `shared/utils` | Pure transforms, validation, formatters. |
| Shared UI | `src/shared/ui/` | shadcn primitives. |

- `services/supabaseClient.ts` is the single Supabase client.
- `services/db.ts` holds the `DB` map of table names and select strings. It merges the per-domain maps in `services/db/` (`coreTables`, `crmTables`, `growthTables`, plus long `*Selects`).
- Services are grouped one folder per domain (`auth`, `share`, `clients`, `team`, `projects`, `posts`, `production`, `tasks`, `chat`, `dashboard`, `notifications`, `analytics`, `crm`, `growth`), one level deep, no `index.ts`.
- Auth calls (`services/auth/`) are split by job: `authService` (sign in/up/out, session, OAuth), `authSessionService` (OAuth popup session check), `authPasswordService` (set/reset/remove password, portal invite).
- Query hooks use `useFetch(load, fallback)` from `src/shared/hooks/useFetch.ts`.

## App shell and routing

- `src/main.tsx` → `src/app/App.tsx` → `src/app/router.tsx` (lazy routes via `lazyRoute.tsx`).
- `router.tsx` only joins the route tables in `src/app/routes/`: `publicRoutes`, `teamRoutes` (+ `teamPages`), `clientRoutes`, and `growthRoutes` (shared by both portals).
- Layouts in `src/shared/layouts/`: `PublicLayout`, `TeamLayout`, `ClientLayout`, `ShareLayout`, `AppShellLayout`.
- Route guards `TeamRoute`, `ClientRoute`, `UserRoute` redirect by `profiles.role` ([SECURITY.md](./SECURITY.md)).

| Portal | Base path | Code |
|--------|-----------|------|
| Public site + auth | `/`, `/about`, `/auth` | `features/public`, `features/auth` |
| Team portal | `/team-portal/*` | most features; shell in `features/team-portal-shell` |
| Client portal | `/client-portal/*` | `features/client-portal` + shared feature pages; shell in `features/client-portal-shell` |
| Pending user | `/user-portal` | `features/user-portal` |
| Share links | `/share/project/:token`, `/share/plan/:token` | `features/share` |

## Domain

```
client (company)
  ├── SM project ──► posts, tasks, team seats
  ├── dev project ──► tasks, team seats
  ├── other project ──► tasks, team seats
  ├── production plans ──► items (content), team seats
  ├── shoot bookings
  └── Growth accounts (organic + ad)
leads (Sales CRM) ──► stages, activities, follow-ups; convert → client
```

Tables, relationships and migrations: [database.md](./database.md).

## Brand

`brandManifest.json` at the repo root is the single source of truth for agency name, tagline, SEO title/description, contact details, assistant name, portal labels, and logo paths. Typed access: `BRAND` from `src/shared/constants/brand.ts` (`src/shared/types/brand.ts`). That file imports the JSON with a relative path (`../../../brandManifest.json`) — the one allowed import outside `@/`, because the owner keeps the manifest at the repo root. A Vite `transformIndexHtml` plugin injects escaped `seo.title` and `seo.description` into `index.html` (no extra tags yet). Portal `routeBase` in the manifest is documentation only; routing uses `TEAM_PORTAL_BASE_PATH` / `CLIENT_PORTAL_BASE_PATH` in `src/shared/constants/routes.ts`. Storage keys that contain the brand slug stay hard-coded so preferences are not reset. Outside `src/`: PHP reads the manifest (`brandName()` in `scripts/php/lib/bootstrap.php`; deploy copies it into `php/`), and the assistant edge function receives `brandName` / `assistantName` in the request context. Old migrations keep their hard-coded strings.

## Auth flow (summary)

`AuthProvider` (state in `useAuthSession`) loads the session once and reacts to sign in / sign out. A DB trigger (`link_profile_by_email`) plus an RPC fallback link a profile to a team member or client by email. Full detail: [SECURITY.md](./SECURITY.md).

## Feature folders

| Feature | Portal | What |
|---------|--------|------|
| `auth`, `account`, `settings`, `public`, `share`, `user-portal` | all | sign in, profile, preferences, public pages |
| `team-portal`, `team-portal-shell` | team | dashboard, nav shell |
| `client-portal`, `client-portal-shell` | client | client pages, nav shell |
| `clients-management`, `team-management` | team | clients, roster |
| `projects-management` (SM), `development-projects`, `other-projects` | team + client | projects |
| `posts-management`, `post-approvals` | team + client | posting calendar, backdated approvals |
| `production-planner`, `shoot-bookings` | team + client | shoot plans, booking slots |
| `tasks-management`, `chat` | team + client | tasks, subtasks, task + project chat |
| `notifications` | team | inbox |
| `analytics`, `reports` | team | agency activity, sales dashboard, reports |
| `growth-and-analytics` | team + client | Meta / Google dashboards, learning, custom reports, assistant |
| `crm` | team (sales) | Sales CRM ([sales-crm.md](../product/sales-crm.md)) |
