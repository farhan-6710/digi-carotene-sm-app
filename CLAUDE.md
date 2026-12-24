# Digi Carotene

Team and client portal for a digital marketing agency. React 19, Vite, Supabase, shadcn/ui, Bun.

Two plain JavaScript apps: `client/` (React, axios, TanStack Query) and `server/` (Express). Every area goes through the server; the client never talks to Supabase. Work on the `dev` branch. Do not merge it into `main` before the [switch to the `dc_` tables](docs/DEPLOY.md#the-switch-to-the-dc_-tables). The reference for every pattern is the owner's DayFlow project, next to this one in `my-work/my-projects/dayflow` (`apps/web`).

@docs/RULES.md

## Commands

In `client/`: `bun run dev` · `bun run build` · `bun run lint` · `bun run test`

In `server/`: `bun run dev` · `bun run lint` · `bun run test`

## Read when needed

- Brand values (name, contact, social links, logo files, SEO): client/brand_manifest.js
- What the product does: docs/PRD.md
- How it works, code layout, data, decisions, gotchas: docs/ARCHITECTURE.md
- UI work: docs/DESIGN.md
- Login, roles, RLS: docs/SECURITY.md
- A test login for each role: docs/TEST_ACCOUNTS.md
- Edge cases and how they are solved: docs/EDGE_CASES.md
- Keys, setup, commands: README.md
- Hosting, deploys, migrations, Meta and Google setup: docs/DEPLOY.md
- Status and to-dos: docs/TASKS.md
- Manager specs (never edit): docs/product/

After each change, keep the docs and docs/TASKS.md current.
