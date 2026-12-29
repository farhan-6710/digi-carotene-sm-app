# Digi Carotene

Team and client portal for digital marketing agencies. Each agency is an organisation that sees only its own data. React 19, Vite, Supabase, shadcn/ui, Bun.

Two plain JavaScript apps: `client/` (React, axios, TanStack Query) and `server/` (Express). Every area goes through the server; the client never talks to Supabase. Work on the `dev` branch. The reference for every pattern is the owner's DayFlow project, next to this one in `my-work/my-projects/dayflow` (`apps/web`).

@docs/RULES.md

## Commands

In `client/`: `bun run dev` · `bun run build` · `bun run lint` · `bun run test`

In `server/`: `bun run dev` · `bun run lint` · `bun run test`

## Read when needed

- Brand values (name, contact, social links, logo files, SEO): client/brand_manifest.js
- What the product does: docs/PRD.md
- How it works, code layout, data, decisions, gotchas: docs/ARCHITECTURE.md
- UI work: docs/DESIGN.md
- Organisations, login, roles, RLS: docs/SECURITY.md
- Edge cases and how they are solved: docs/EDGE_CASES.md
- Keys, setup, commands: README.md
- Hosting, deploys, migrations: docs/DEPLOY.md
- Meta and Google setup guide for an agency: docs/CONNECT_META_AND_GOOGLE.md
- How Instagram, Facebook, Meta Ads and Google Ads are built: docs/CONNECTED_ACCOUNTS.md
- Status and to-dos: docs/TASKS.md
- Manager specs (never edit): docs/product/

After each change, keep the docs and docs/TASKS.md current.
