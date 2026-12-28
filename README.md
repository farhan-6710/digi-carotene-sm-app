# Digi Carotene

Team and client portal for digital marketing agencies. Each agency registers its own organisation and sees only its own data.

## Features

- Content calendar with client approvals
- Projects, tasks, production plans and shoot bookings
- Sales CRM
- Instagram, Facebook, Meta Ads and Google Ads analytics, with an assistant (Pulse)
- Separate portals for the team and for each client
- Organisations: own team, clients, roles, settings and keys for each agency

## Stack

React 19, Vite, JavaScript, Tailwind 4, shadcn/ui, Express, Supabase, Bun. The client runs on Vercel and the server on Render ([hosting](docs/DEPLOY.md)).

## Setup

Needs only Bun. The server reads `server/.env`; the client reads no `.env`.

```bash
cp server/.env.example server/.env
```

Fill in the Supabase URL and publishable key (see [Keys](#keys)). The app starts without the other values ([what then does not work](docs/DEPLOY.md#the-server)). To work without live data, use a [test project](docs/DEPLOY.md#test-project). Then start the server:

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
| `BUN_VERSION` | Render | the Bun version Render installs | `bun --version` on your computer |
| `VITE_API_URL` | Vercel | address of the server; `http://localhost:4000` without it | — |
| `RESEND_API_KEY` | `server/.env` | meeting invites, email alerts and Growth reports | Resend → API Keys, with sending access |
| `EMAIL_FROM` | `server/.env` | the sender of those emails, such as `Digi Carotene <hello@example.com>` | a domain that is verified in Resend |
| Resend SMTP password | Supabase → Authentication → Emails | sign-up and reset emails | Resend → API Keys |
| `GEMINI_API_KEY` | `server/.env` | Pulse | [Google AI Studio](https://aistudio.google.com/apikey) |
| `ORGANISATION_KEYS_SECRET` | `server/.env` | encrypts the keys of the organisations | `openssl rand -hex 32`, another one for each environment |

Live, the `server/.env` values are on Render ([which are needed](docs/DEPLOY.md#the-server)).

The Meta and Google Ads keys are not here: each organisation enters its own in the app ([how](docs/CONNECTED_ACCOUNTS.md#the-keys)).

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
| `server/` | `bun run test-email you@example.com` | sends one test alert, with `server/.env` |
| `server/` | `bun run start` | the server as on the host, which sets the values itself |
| both | `bun run lint`, `bun run test` | checks. They need no `.env` |

## Docs

`client/` is the app, `server/` the Express server and `supabase/` the database scripts, each explained in [ARCHITECTURE](docs/ARCHITECTURE.md#code-layout).

| File | Read it for |
|------|-------------|
| [RULES](docs/RULES.md) | how code is written here |
| [PRD](docs/PRD.md) | what the product does |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | how it works, code layout, data, decisions |
| [DESIGN](docs/DESIGN.md) | UI components and patterns |
| [SECURITY](docs/SECURITY.md) | organisations, login, roles, access rules |
| [EDGE_CASES](docs/EDGE_CASES.md) | what can go wrong, and how the app deals with it |
| [DEPLOY](docs/DEPLOY.md) | hosting, deploys, migrations |
| [CONNECTED_ACCOUNTS](docs/CONNECTED_ACCOUNTS.md) | Instagram, Facebook, Meta Ads and Google Ads: setup, loading, errors |
| [TASKS](docs/TASKS.md) | status and to-dos |

This repository is public: never commit secrets.
