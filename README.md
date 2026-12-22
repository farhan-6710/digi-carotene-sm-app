# Digi Carotene

Team and client portal for Digi Carotene, a digital marketing agency.

## Features

- Content calendar with client approvals
- Projects, tasks, production plans and shoot bookings
- Sales CRM
- Instagram, Facebook, Meta Ads and Google Ads analytics, with an assistant (Pulse)
- Separate portals for the team and for each client

## Stack

React 19, Vite, JavaScript, Tailwind 4, shadcn/ui, Express, Supabase, Bun. Static hosting on Hostinger; every push to `main` goes live.

## Setup

Needs Bun and the `php` CLI. The server reads `server/.env`; the client reads no `.env`, and until the [refactor](docs/ARCHITECTURE.md#the-refactor) is done it gets two public keys from `config.php`.

```bash
cp server/.env.example server/.env
```

```bash
cp scripts/php/config.example.php scripts/php/config.php
```

Fill in the Supabase URL and publishable key in both (see [Keys](#keys)). Then start the server:

```bash
bun install --cwd server
```

```bash
bun run --cwd server dev
```

And in a second terminal the client:

```bash
bun install --cwd client
```

```bash
bun run --cwd client dev
```

Open http://localhost:5173. Google sign-in works only on that port.

## Keys

| Name | Where | Purpose | Get it from |
|------|-------|---------|-------------|
| `supabase_url`, `supabase_publishable_key` | `config.php` | the browser's Supabase connection (public) | Supabase → Project Settings → API |
| `supabase_service_key` | `config.php` | secret; nothing reads it today | same page |
| `resend_api_key`, `resend_from` | `config.php` | secret; nothing reads them today | Resend dashboard |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | `server/.env` | the same two public values, for the server | same page |
| `CLIENT_ORIGIN` | `server/.env` | web addresses that may call the server, split by commas | — |
| `VITE_API_URL` | the client build | address of the server; `http://localhost:4000` without it | — |
| Resend SMTP password | Supabase → Authentication → Emails | sign-up and reset emails | Resend → API Keys |
| `GEMINI_API_KEY` | edge function secret, `server/.env` | assistant | [Google AI Studio](https://aistudio.google.com/apikey) |
| `META_SYSTEM_USER_TOKEN` | `server/.env`; for the live site also an edge function secret | Meta data | [Connect Meta](docs/DEPLOY.md#connect-meta) |
| `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN` | `server/.env` (not set yet) | Google Ads data | [Connect Google Ads](docs/DEPLOY.md#connect-google-ads) |
| `FTP_HOST`, `FTP_USERNAME`, `FTP_PASSWORD` | GitHub Actions secrets | deploy | Hostinger hPanel |

Edge function secrets: copy `supabase/functions/.env.example`, then see [DEPLOY](docs/DEPLOY.md#edge-functions).

## Database

Run `bunx supabase` in the project root, next to `supabase/`, and the `db:*` scripts in `client/`. Once per machine:

```bash
bunx supabase login
```

```bash
bunx supabase link --project-ref zobqjcjljathvastszep
```

`bun run db:status` compares migrations; `bun run db:push` applies them **to production**. There is no local database. Rules for new migrations: [DEPLOY](docs/DEPLOY.md#database-migrations).

## Commands

| Folder | Command | Does |
|--------|---------|------|
| `client/` | `bun run dev` | the app at http://localhost:5173 |
| `client/` | `bun run build` | build to `client/dist/` |
| `server/` | `bun run dev` | the server at http://localhost:4000, with `server/.env`; restarts after a change |
| `server/` | `bun run start` | the server as on the host, which sets the values itself |
| both | `bun run lint`, `bun run test` | checks. They need no `.env` |

## Layout

```
client/               the app, with its own package.json
  brand_manifest.js   brand values
  public/             copied into the build as is (icons, .htaccess)
  src/                app, pages, components, services, hooks, utils, constants, providers, lib
  test/               Vitest tests, one folder per area
server/               the Express server, with its own package.json
  index.js            starts it, lists the routes, turns errors into messages
  routes/ controllers/ lib/ test/
supabase/             migrations and two edge functions
scripts/              PHP key loader, old migrations
docs/                 documentation
```

## Docs

Brand values: [client/brand_manifest.js](client/brand_manifest.js).

| File | Read it for |
|------|-------------|
| [RULES](docs/RULES.md) | how code is written here |
| [PRD](docs/PRD.md) | what the product does |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | how it works, code layout, data, decisions |
| [DESIGN](docs/DESIGN.md) | UI components and patterns |
| [SECURITY](docs/SECURITY.md) | login, roles, access rules |
| [DEPLOY](docs/DEPLOY.md) | hosting, deploys, migrations, edge functions, connecting Meta and Google |
| [TASKS](docs/TASKS.md) | status and to-dos |

This repository is public: never commit secrets.
