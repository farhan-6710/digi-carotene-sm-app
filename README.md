# Digi Carotene

Team and client portal for Digi Carotene, a digital marketing agency.

## Features

- Content calendar with client approvals
- Projects, tasks, production plans and shoot bookings
- Sales CRM
- Instagram, Facebook, Meta Ads and Google Ads analytics, with an assistant (Pulse)
- Separate portals for the team and for each client

## Stack

React 19, Vite, JavaScript, Tailwind 4, shadcn/ui, Supabase, Bun. Static hosting on Hostinger; every push to `main` goes live.

## Setup

Needs Bun and the `php` CLI. The app reads no `.env`; its keys are in `config.php`.

```bash
cp scripts/php/config.example.php scripts/php/config.php
```

Fill in the two `supabase_*` public keys below, then:

```bash
cd client
```

```bash
bun install
```

```bash
bun run dev
```

## Keys

| Name | Where | Purpose | Get it from |
|------|-------|---------|-------------|
| `supabase_url`, `supabase_publishable_key` | `config.php` | the browser's Supabase connection (public) | Supabase → Project Settings → API |
| `supabase_service_key` | `config.php` | secret; nothing reads it today | same page |
| `resend_api_key`, `resend_from` | `config.php` | secret; nothing reads them today | Resend dashboard |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | `server/.env` (new server) | the same two public values | same page |
| `CLIENT_ORIGIN` | `server/.env` (new server) | web addresses that may call the server | — |
| Resend SMTP password | Supabase → Authentication → Emails | sign-up and reset emails | Resend → API Keys |
| `GEMINI_API_KEY` | edge function secret, `server/.env` | assistant | [Google AI Studio](https://aistudio.google.com/apikey) |
| `META_SYSTEM_USER_TOKEN` | edge function secret, `server/.env` | Meta data | [Connect Meta](docs/DEPLOY.md#connect-meta) |
| `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN` | edge function secret and `server/.env` (not set yet) | Google Ads data | [Connect Google Ads](docs/DEPLOY.md#connect-google-ads) |
| `FTP_HOST`, `FTP_USERNAME`, `FTP_PASSWORD` | GitHub Actions secrets | deploy | Hostinger hPanel |

Edge function secrets: copy `supabase/functions/.env.example`, then see [DEPLOY](docs/DEPLOY.md#edge-functions).

The new Express server ([refactor](docs/ARCHITECTURE.md#the-refactor)) reads only `server/.env`; copy `server/.env.example`. The client needs no `.env` locally (`client/.env.example` shows the one value it can take).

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

In `client/`:

| Command | Does |
|---------|------|
| `bun run dev` | dev server at http://localhost:5173 |
| `bun run build` | build to `client/dist/` |
| `bun run lint`, `bun run test` | checks |

## Layout

```
client/               the app, with its own package.json
  brand_manifest.js   brand values
  public/             copied into the build as is (icons, .htaccess)
  src/                app, pages, components, services, hooks, utils, constants, providers, lib
  test/               Vitest tests, one folder per area
server/               only an env example so far; the refactor adds the server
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
