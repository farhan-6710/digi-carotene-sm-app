# Digi Carotene

Team and client portal for digital marketing agencies: content calendar and approvals, projects, tasks, production plans, shoots, a sales CRM, and results of Instagram, Facebook, Meta Ads and Google Ads. Each agency has its own organisation and sees only its own data.

**Stack:** React 19, Vite, Tailwind 4, shadcn/ui, Express, Supabase, Bun. Plain JavaScript. Live at [digicarotene.in](https://digicarotene.in).

## Setup

You need only [Bun](https://bun.sh) and the keys of the live Supabase project. There is no test database: what you save on your computer is live data.

```bash
cp server/.env.example server/.env
```

Fill in the two Supabase values. The server starts without the others. Then:

```bash
bun install --cwd server
```

```bash
bun run --cwd server dev
```

In a second terminal:

```bash
bun install --cwd client
```

```bash
bun run --cwd client dev
```

Open http://localhost:5173. The server accepts only this address.

## Keys

| Name | Where | For | Get it from | Without it |
|------|-------|-----|-------------|------------|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | server | database and login | Supabase → Project Settings → API | the server does not start |
| `CLIENT_ORIGIN` | server | web addresses that may call the server, split by commas. Buttons in emails open the first | — | only `http://localhost:5173` works |
| `ORGANISATION_KEYS_SECRET` | server | encrypts the Meta and Google keys of the organisations | `openssl rand -hex 32` ([read this first](docs/DEPLOY.md#the-secret-for-organisation-keys)) | no keys can be saved, no results load |
| `GEMINI_API_KEY` | server | Pulse, the assistant | [Google AI Studio](https://aistudio.google.com/apikey) | Pulse does not answer |
| `RESEND_API_KEY` | server | invites, alerts and reports by email | Resend → API Keys, sending access | no emails |
| `EMAIL_FROM` | server | their sender, such as `Digi Carotene <hello@example.com>` | a domain verified in Resend | no emails |
| `BUN_VERSION` | Render only | the Bun version to install | `bun --version` | Render picks one |
| `VITE_API_URL` | Vercel only | address of the server. Public | — | `http://localhost:4000` |

- "Server" means `server/.env` on your computer and the environment on Render.
- Sign-up and reset emails come from Supabase, with a Resend SMTP password in Authentication → Emails.
- Each organisation enters its own Meta and Google Ads keys in the app ([guide](docs/CONNECT_META_AND_GOOGLE.md)).

## Commands

| Folder | Command | Does |
|--------|---------|------|
| `client/` | `bun run dev` | the app at http://localhost:5173 |
| `client/` | `bun run build` | build to `client/dist/` |
| `client/` | `bun run tauri:dev`, `bun run tauri:build` | the [desktop app](docs/DEPLOY.md#desktop-app). Needs Rust |
| `server/` | `bun run dev` | the server at http://localhost:4000, restarts after a change |
| `server/` | `bun run start` | the server as on Render, without `server/.env` |
| `server/` | `bun run test-email you@example.com` | sends one test alert |
| both | `bun run lint`, `bun run test` | checks. They need no `.env` |

## Docs

| File | Read it for |
|------|-------------|
| [RULES](docs/RULES.md) | how code is written here |
| [PRD](docs/PRD.md) | what the product does |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | code layout, data, decisions, surprises |
| [DESIGN](docs/DESIGN.md) | UI parts and patterns |
| [SECURITY](docs/SECURITY.md) | organisations, login, roles, access rules |
| [DEPLOY](docs/DEPLOY.md) | hosting, deploys, migrations |
| [CONNECT_META_AND_GOOGLE](docs/CONNECT_META_AND_GOOGLE.md) | setup guide for an agency, and how it is built |
| [TASKS](docs/TASKS.md) | what is open |

This repository is public: never commit secrets.
