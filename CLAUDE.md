# Digi Carotene

Team and client portal for digital marketing agencies. Each agency is an organisation that sees only its own data. React 19, Vite, Express, Supabase, shadcn/ui, Bun.

Two plain JavaScript apps: `client/` and `server/`. The client talks only to our server, never to Supabase. Work on the `dev` branch. For patterns, the reference is the owner's DayFlow project (`my-work/my-projects/dayflow`, `apps/web`).

@docs/RULES.md

## Commands

- `client/`: `bun run dev` · `bun run build` · `bun run lint` · `bun run test`
- `server/`: `bun run dev` · `bun run lint` · `bun run test`

## Read when needed

- Setup and keys: README.md
- What the product does: docs/PRD.md
- Code layout, data, decisions, surprises: docs/ARCHITECTURE.md
- UI: docs/DESIGN.md
- Organisations, login, roles, access rules: docs/SECURITY.md
- Hosting, deploys, migrations: docs/DEPLOY.md
- Instagram, Facebook, Meta Ads, Google Ads: docs/CONNECT_META_AND_GOOGLE.md
- Open to-dos: docs/TASKS.md
- Manager specs (never edit): docs/product/
- Our name, contact, logo files, SEO: client/brand_manifest.js

After each change, keep the docs current. docs/TASKS.md holds only what is open.
