# Digi Carotene

Team and client portal for Digi Carotene, a digital marketing agency.

## Features

- Content calendar with client approvals
- Projects, tasks, production plans and shoot bookings
- Sales CRM
- Instagram, Facebook, Meta Ads and Google Ads analytics, with an assistant (Pulse)
- Separate portals for the team and for each client

## Stack

React 19, Vite, JavaScript, Tailwind 4, shadcn/ui, Express, Supabase, Bun. The client runs on Vercel and the server on Render ([hosting](docs/DEPLOY.md)).

## Setup

Needs only Bun. The server reads `server/.env`; the client reads no `.env`.

```bash
cp server/.env.example server/.env
```

Fill in the Supabase URL and publishable key (see [Keys](#keys)). The app starts without the other keys; Growth and Pulse need theirs. Then start the server:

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
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | `server/.env` | the server's Supabase connection | Supabase → Project Settings → API |
| `CLIENT_ORIGIN` | `server/.env` | web addresses that may call the server, split by commas | — |
| `APP_ENV`, `TEST_ACCOUNTS` | `server/.env`, never on Render | one-click test logins in development | [Test accounts](docs/TEST_ACCOUNTS.md#sign-in-with-one-click) |
| `BUN_VERSION` | Render | the Bun version Render installs | `bun --version` on your computer |
| `VITE_API_URL` | Vercel | address of the server; `http://localhost:4000` without it | — |
| `RESEND_API_KEY` | `server/.env` | meeting invites and Growth reports by email | Resend → API Keys, with sending access |
| `EMAIL_FROM` | `server/.env` | the sender of those emails, such as `Digi Carotene <hello@example.com>` | a domain that is verified in Resend |
| Resend SMTP password | Supabase → Authentication → Emails | sign-up and reset emails | Resend → API Keys |
| `GEMINI_API_KEY` | `server/.env` | Pulse | [Google AI Studio](https://aistudio.google.com/apikey) |
| `META_SYSTEM_USER_TOKEN` | `server/.env` | Meta data | [Connect Meta](docs/DEPLOY.md#connect-meta) |
| `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN` | `server/.env` (not set yet) | Google Ads data | [Connect Google Ads](docs/DEPLOY.md#connect-google-ads) |

Live, the `server/.env` values are on Render ([which are needed](docs/DEPLOY.md#the-server)). The old site has its own copies until it is [removed](docs/DEPLOY.md#what-to-remove-of-the-old-site).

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
  brand_manifest.js   name, contact, social links, logo files, SEO
  brand/              the logo all other logo files are made from
  public/             logos, icons and the pictures of empty screens, copied into the build as is
  src-tauri/icons/    icons for the later desktop app
  src/                app, pages, components, services, hooks, utils, constants, providers, lib
  test/               Vitest tests, one folder per area
server/               the Express server, with its own package.json
  index.js, app.js    opens the port; the server itself, with its routes
  routes/ controllers/ lib/ growth/ assistant/ test/
supabase/             migrations, and two scripts for the tables from before December 2026
vercel.json           how Vercel builds the client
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
| [EDGE_CASES](docs/EDGE_CASES.md) | what can go wrong, and how the app deals with it |
| [DEPLOY](docs/DEPLOY.md) | hosting, deploys, migrations, connecting Meta and Google |
| [TASKS](docs/TASKS.md) | status and to-dos |

This repository is public: never commit secrets.
