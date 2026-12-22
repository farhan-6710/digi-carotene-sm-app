# Digi Carotene

Team and client portal for a digital marketing agency. React 19, Vite, Supabase, shadcn/ui, Bun.

**Being refactored** to a plain JavaScript `client/` (React, axios, TanStack Query) and `server/` (Express), with no edge functions. Work on the `dev` branch; no database changes. Everything goes through the server except Pulse and a part of Growth (connecting accounts and Refetch, content, the overview, learning, reports), which still talk straight to Supabase, through the bridge `client/src/services/supabaseClient.js`. Read [the refactor](docs/ARCHITECTURE.md#the-refactor) before writing code. The reference for every pattern is the owner's DayFlow project, next to this one in `my-work/my-projects/dayflow` (`apps/web`).

@docs/RULES.md

## Commands

In `client/`: `bun run dev` · `bun run build` · `bun run lint` · `bun run test`

In `server/`: `bun run dev` · `bun run lint` · `bun run test`

## Read when needed

- Brand values (name, copy, colours, contact): client/brand_manifest.js
- What the product does: docs/PRD.md
- How it works, code layout, data, decisions, gotchas: docs/ARCHITECTURE.md
- UI work: docs/DESIGN.md
- Login, roles, RLS: docs/SECURITY.md
- Keys, setup, commands: README.md
- Hosting, deploys, migrations, Meta and Google setup: docs/DEPLOY.md
- Status and to-dos: docs/TASKS.md
- Manager specs (never edit): docs/product/

After each change, keep the docs and docs/TASKS.md current.
