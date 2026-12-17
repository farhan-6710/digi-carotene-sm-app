# Digi Carotene

Team and client portal for Digi Carotene, a digital marketing agency.

- Content calendar with client approvals
- Projects, tasks, production plans and shoot bookings
- Sales CRM
- Meta and Google Ads analytics with an assistant

## Stack

React 19, Vite, TypeScript, Tailwind 4, shadcn/ui, Supabase, Bun. Static hosting on Hostinger.

## Setup

Needs Bun and the `php` CLI.

```bash
bun install
cp scripts/php/config.example.php scripts/php/config.php
```

Fill in `scripts/php/config.php`, then:

```bash
bun run dev
```

The app runs at http://localhost:5173.

## Keys

There is no `.env` file.

| Name | Where it goes | Purpose | Get it from |
|------|---------------|---------|-------------|
| `supabase_url` | `config.php` | API address (public) | Supabase → Project Settings → API |
| `supabase_publishable_key` | `config.php` | browser key (public) | same page |
| `supabase_service_key` | `config.php` | secret, unused today | same page |
| `resend_api_key`, `resend_from` | `config.php` | unused today | Resend dashboard |
| Resend SMTP password | Supabase → Authentication → SMTP | sign-up and reset emails | Resend API key |
| `GEMINI_API_KEY` | Supabase Edge Function secrets | assistant | Google AI Studio |
| `META_SYSTEM_USER_TOKEN`, `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN` | Supabase Edge Function secrets | Growth Meta and Google calls | [docs/GROWTH.md](docs/GROWTH.md) |
| `FTP_HOST`, `FTP_USERNAME`, `FTP_PASSWORD` | GitHub Actions secrets | deploy | Hostinger hPanel |

## Database

```bash
bunx supabase login
```

```bash
bunx supabase link --project-ref zobqjcjljathvastszep
```

`bun run db:status` compares local and remote. `bun run db:push` applies migrations **to production**. Details: [docs/DATABASE.md](docs/DATABASE.md).

## Commands

| Command | Does |
|---------|------|
| `bun run dev` | dev server |
| `bun run build` | type check and build to `dist/` |
| `bun run typecheck` | type check |
| `bun run lint` | lint, including the 120-line limit |
| `bun test` | tests |

## Layout

```
brand_manifest.ts     brand values
src/app/              router and routes
src/features/         one folder per feature
src/services/         all external calls
src/shared/           shared components, hooks, utils
supabase/             migrations and the edge functions (assistant, growth-proxy)
scripts/              PHP config loader, old migrations
docs/                 documentation
```

## Docs

[Product](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN.md) · [Database](docs/DATABASE.md) · [Security](docs/SECURITY.md) · [Deploy](docs/DEPLOY.md) · [Growth setup](docs/GROWTH.md) · [Tasks](docs/TASKS.md) · [Rules](docs/RULES.md) · [Brand](brand_manifest.ts)

A push to `main` deploys the live site, but deploys are paused: [docs/DEPLOY.md](docs/DEPLOY.md#deploys-paused). The repository is public: never commit secrets.
