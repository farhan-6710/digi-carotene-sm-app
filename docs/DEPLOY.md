# Deploy

Live at [digicarotene.in](https://digicarotene.in). Work happens on `dev`. **Only `main` goes live.**

| Part | Service and account | Name or address | After a push to `main` |
|------|---------------------|-----------------|------------------------|
| Client | Vercel, Pro, info@digicarotene.com | `digi-carotene-sm-app` | deploys by itself |
| Server | Render, Free, info@digicarotene.com | https://digi-carotene-sm-app.onrender.com | deploys when `server/` changed |
| Database, logins, files | Supabase, Farhan's account | project `zobqjcjljathvastszep`, Tokyo | **nothing: run changes by hand first** |
| Keeps the server awake | UptimeRobot, free, info@digicarotene.com | checks `/health` every 5 minutes | — |
| DNS | Hostinger, info@digicarotene.com. The domain is registered at GoDaddy | [records](#domain) | — |
| Code | GitHub, public, Farhan's account | [digi-carotene-sm-app](https://github.com/farhan-6710/digi-carotene-sm-app) | — |

When API addresses change, client and server must go live together. Tabs that were open before need a reload.

## Server on Render

| Setting | Value |
|---------|-------|
| Branch, Root Directory | `main`, `server` |
| Build Command | `bun install --frozen-lockfile` |
| Start Command | `bun run start` |
| Health Check Path | `/health` |
| Auto-Deploy | On Commit |
| Region | Singapore, the nearest to Tokyo. It can't be changed later |
| Instances | **1.** Live connections, running syncs and email counts are in memory |

- Environment: every "server" value of the [key table](../README.md#keys), and `BUN_VERSION`. `CLIENT_ORIGIN` is `https://digicarotene.in`. Do not set `PORT`.
- Is it running? `/health` answers `{"status":"ok"}`.
- A free server sleeps without visits, and the next visitor waits about a minute. That is why UptimeRobot calls it.
- Free Render gives 750 hours a month for all services together, and this server uses about 744. Add no second free service.

### The secret for organisation keys

- `ORGANISATION_KEYS_SECRET` belongs to the database. When it is lost or changed, every organisation has to enter its keys again. Keep a safe copy.
- A local server with the live database needs the same one as Render.

## Client on Vercel

- Root Directory is the project root, not `client`. `vercel.json` holds the build settings, sends every address to `index.html`, and keeps `dev` from deploying.
- Environment: only `VITE_API_URL=https://digi-carotene-sm-app.onrender.com`, without `/` at the end. Deploy again after changing it.
- Domains: `digicarotene.in`, and `www.digicarotene.in`, which redirects to it.
- Nobody can sign in at the `vercel.app` address: the server accepts only `CLIENT_ORIGIN`.
- Keep the Pro plan: Hobby is for non-commercial use only.
- After a change of title, description or share picture, send yourself a link in WhatsApp and look at the preview.

## Domain

DNS is managed at Hostinger. Do not change the nameservers. Two records belong to the website; all others are for email, leave them alone.

| Name | Record |
|------|--------|
| `@` | `A` `216.198.79.1` |
| `www` | `CNAME` `1e1625100f116540.vercel-dns-017.com` |

## Database changes

- The four files in `supabase/migrations/` build the whole database: tables and storage buckets, functions and triggers, access rules, starting data. **Run them only on an empty database.**
- A change goes straight into these files, and the owner runs the same change once on the live database, in the Supabase SQL Editor. Both must give the same result.
- Run it **before** the app code that needs it goes live.
- `001` turns on `btree_gist` for the shoot times, `002` `pg_cron` for the morning job.
- Older migrations are in Git: `git log --diff-filter=D -- supabase/migrations scripts/migrations`.
- Scripts for the live data are named `*.private.sql`, which Git ignores. `liveScript.test.js` is skipped where they are missing.
- The tables from before `dc_` exist only in the owner's backup. Never delete it without asking.

## New database

1. Run the four files in their order in the SQL Editor.
2. Authentication → URL Configuration: the address of the app as Site URL, and as redirect addresses `/auth?form-type=login`, `/auth?form-type=reset-password` and `/auth/oauth-callback` under it. The server also accepts only addresses in `CLIENT_ORIGIN`.
3. Authentication → Sign In / Providers: keep **Confirm email** on.
4. Google sign-in: the redirect address in Google Cloud is `https://<project>.supabase.co/auth/v1/callback`.
5. Authentication → Emails: the SMTP of Resend.
6. Sign up in the app and choose "Create organisation". Then fill Settings → Organisation, Team, Clients, Projects, Posts.
7. Mark the owner of the app, as below.

## Mark the owner of the app

Only in the SQL Editor, with the email of their login. It must show one row. `false` takes the mark away.

```sql
update dc_profiles p set is_app_owner = true from auth.users u
where u.id = p.id and lower(u.email) = lower('the email') returning u.email;
```

## Pause an organisation

Only the owner of the app: Organisations in the sidebar, then Pause. Open undoes it, and nothing is lost.

## Desktop app

The same client in a Tauri window, for macOS and Windows: `client/src-tauri/`. How it works: [ARCHITECTURE](./ARCHITECTURE.md#desktop-app). It is not released yet.

**Once, before the first build** (owner):

| Where | What |
|-------|------|
| Render, `CLIENT_ORIGIN` | `https://digicarotene.in,tauri://localhost,http://tauri.localhost`. The website stays first: buttons in emails open the first one |
| Supabase → Authentication → URL Configuration | the redirect address `https://digicarotene.in/auth/desktop-oauth-bridge` |
| `main` | the client with the page `/auth/desktop-oauth-bridge` is live |

**Build.** It needs [Rust](https://rustup.rs), on the system you build for. On Windows also the Microsoft C++ Build Tools.

1. Set the version in `tauri.conf.json`, `Cargo.toml` and `Cargo.lock`.
2. In `client/` on macOS:

```bash
VITE_API_URL=https://digi-carotene-sm-app.onrender.com bun run tauri:build
```

On Windows, in PowerShell:

```powershell
$env:VITE_API_URL="https://digi-carotene-sm-app.onrender.com"; bun run tauri:build
```

The installers are in `client/src-tauri/target/release/bundle/`.

- When the address of the server changes, change it in the `csp` of `tauri.conf.json` too (`https` and `wss`), and build again. An installed app keeps the old one. The same goes for the Supabase project: `frame-src`, and `STORAGE_HOST` in `main.rs`.
- Local: `bun run tauri:dev` in `client/`, with the server running. Signing in with Google works only in an installed app, because the system must know the `digicarotene://` links.
- New icons: `bunx tauri icon public/icons/icon-512.png`, then keep only the three files that `tauri.conf.json` names.
- The app is not signed, so both systems warn on the first open. It does not update itself.

**Test on macOS and Windows** before giving it to anyone:

- sign in with email and with Google, also with the app closed while the browser is open
- a CSV export of leads and the PDF of a client report: both go to the Downloads folder
- a share link and a task link start with `https://digicarotene.in`
- links to WhatsApp, a website, an email address and a phone number open outside the app
- a change by someone else shows without a reload
