# Deploy and setup

**Live since 2026-12-23** at [digicarotene.in](https://digicarotene.in). The client runs on Vercel, the Express server on Render, and the data is in Supabase.

## Where everything runs

| What | Service | Account | Address or name |
|------|---------|---------|-----------------|
| Client (`client/`) | Vercel, Hobby plan | **info@digicarotene.com** | project `digi-carotene-sm-app`, https://digicarotene.in |
| Server (`server/`) | Render, Free plan | **info@digicarotene.com** | service `digi-carotene-sm-app`, https://digi-carotene-sm-app.onrender.com |
| Pinger that keeps the server awake | UptimeRobot, free plan | **info@digicarotene.com** | one monitor on `/health` of the server |
| Database, logins, files | Supabase | **Farhan's account** | project `zobqjcjljathvastszep`, Tokyo |
| Code | GitHub, public | **Farhan's account** (`farhan-6710`) | [digi-carotene-sm-app](https://github.com/farhan-6710/digi-carotene-sm-app) |
| DNS of `digicarotene.in` | Hostinger | **info@digicarotene.com** | [records](#domain); the domain itself is registered at GoDaddy |

Vercel, Render, UptimeRobot and Hostinger are on the company account, info@digicarotene.com. **Supabase and the GitHub repository are still on Farhan's account.**

## Deploys

Work happens on `dev`. Only `main` goes live.

| Part | What a push to `main` does |
|------|----------------------------|
| Server | Render deploys it by itself when something in `server/` changed |
| Client | Vercel deploys it by itself. `git.deploymentEnabled` in `vercel.json` keeps `dev` from deploying |
| Database | Nothing. Run migrations by hand, **before** pushing app code that needs them |

## The server

Locally: copy `server/.env.example` to `server/.env`, then `bun run dev` in `server/` ([README](../README.md#setup)). A missing Supabase value stops it at startup with the name of the value.

**Render**, one Web Service:

| Setting | Value |
|---------|-------|
| Branch | `main` |
| Root Directory | `server` |
| Build Command | `bun install --frozen-lockfile` |
| Start Command | `bun run start` |
| Health Check Path | `/health` |
| Auto-Deploy | On Commit |
| Region | Singapore, the nearest to Supabase in Tokyo. It cannot be changed later |
| Instances | 1. Live connections, and which Growth account is being loaded, are kept in memory |
| Environment | the values below. Do not set `PORT`: Render does that |

| Value on Render | Without it |
|-----------------|------------|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | the server does not start |
| `CLIENT_ORIGIN=https://digicarotene.in` | the browser blocks every request, and nobody can sign in |
| `BUN_VERSION` (the local `bun --version`) | Render picks its own version |
| `META_SYSTEM_USER_TOKEN` | no new Instagram, Facebook and Meta Ads numbers |
| `GEMINI_API_KEY` | Pulse does not answer |
| `RESEND_API_KEY`, `EMAIL_FROM` | no meeting invites and no reports by email |
| the four `GOOGLE_*` values | no Google Ads |

A free Render workspace gets 750 hours a month for all its free services together, and one server that never sleeps uses about 744. So add no second free service to this workspace.

**Is it running?** https://digi-carotene-sm-app.onrender.com/health answers `{"status":"ok"}`.

## UptimeRobot

One HTTP monitor on `https://digi-carotene-sm-app.onrender.com/health`, every 5 minutes. A free Render server goes to sleep without visits, and the next visitor then waits about a minute.

## The client

**Vercel**, one project from this repository:

- Root Directory: the project root, not `client`. `vercel.json` there holds the build settings and sends every address to `index.html`, so a refresh works on any page.
- Environment: only `VITE_API_URL=https://digi-carotene-sm-app.onrender.com`, without `/` at the end. The build puts it in the client, so deploy again after changing it.
- Domains: `digicarotene.in`, and `www.digicarotene.in`, which redirects to it.
- https://digi-carotene-sm-app.vercel.app opens too, but nobody can sign in there: the server accepts only the addresses in `CLIENT_ORIGIN`.
- The Hobby plan is for non-commercial use only, so this project has to move to Pro.
- `client/public/robots.txt` keeps search engines out of share links, sign-in and the portals.
- After a deploy that changes the title, description or share picture, send yourself one link in WhatsApp and look at the preview.

## Domain

`digicarotene.in` is registered at GoDaddy, and its DNS records are managed at **Hostinger**. Do not change the nameservers. Two records belong to the website:

| Name | Now (Vercel) | Before (old site) |
|------|--------------|-------------------|
| `@` | `A` `216.198.79.1` | `ALIAS` `digicarotene.in.cdn.hstgr.net` |
| `www` | `CNAME` `1e1625100f116540.vercel-dns-017.com` | `CNAME` `www.digicarotene.in.cdn.hstgr.net` |

All other records are for email and Resend. Leave them alone.

## Going back to the old site

The database is the same for both versions, so put the two "before" records back at Hostinger. Delete the `A` record first: Hostinger does not allow it next to an `ALIAS`. This works only while the old site and the edge functions still exist.

## Desktop app, after go-live

The client in a Tauri window, copied from DayFlow (`apps/web/client/src-tauri`). Building it needs Rust, on the system you build for (macOS or Windows).

- Local: `bun run tauri:dev` in `client/`, with the server running.
- Release: set the new version in `tauri.conf.json`, `Cargo.toml` and `Cargo.lock` in `client/src-tauri/`, then run this in `client/`. The address must be given, because without it the client calls `http://localhost:4000`:

```bash
VITE_API_URL=https://digi-carotene-sm-app.onrender.com bun run tauri:build
```

| Must match | Where |
|------------|-------|
| `tauri://localhost,http://tauri.localhost` | added to `CLIENT_ORIGIN` on Render and in `server/.env` |
| The Render address (`https` and `wss`) and the Supabase address, for file uploads | `csp` in `tauri.conf.json` |
| `https://digicarotene.in/auth/desktop-oauth-bridge` | Supabase → Authentication → URL Configuration. Google sign-in on the desktop returns through this page |

The app is not signed, so macOS and Windows warn on the first open.

To copy for Google sign-in: `useTauriOAuthDeepLink`, `oauthDesktop.js`, `platform.js` and `DesktopOAuthBridgePage`, with the link scheme `digicarotene://`. The bridge page must be on the live site before the app is built. What behaves differently in a desktop window:

- Share, task and email links are built from `https://digicarotene.in`, not from the window's own address.
- Links that open a new tab must open in the normal browser.
- CSV and PDF exports and attachment downloads may do nothing. Test each on macOS and Windows, and save through Tauri where needed.

## The old site on Hostinger

The static version from before the refactor (last commit `86cd68ff`), on the **Digi Carotene Hostinger account** in `public_html/`. Its keys are in `php/config.php` there. Nothing updates it any more: a push to `main` no longer uploads to Hostinger. It stays until [the clean-up](#what-to-remove-after-go-live), as the way back.

## Keys

Names, purpose and where to get each: [README](../README.md#keys).

## Database migrations

Files are `supabase/migrations/NNN_<name>.sql`, numbered in order. Never edit an applied one; the next is `005`. The four files build the whole database: `001` tables, `002` functions and triggers, `003` access rules, `004` starting data. The files from before are in Git (`git log --diff-filter=D -- supabase/migrations scripts/migrations`).

### The switch to the `dc_` tables

Once, in a quiet moment, with the database password. Run everything in the project root.

1. A fresh backup with `pg_dump`.
2. Take the old migrations out of the history in Supabase. This changes only the list, no table:

```bash
bunx supabase migration repair --remote --status reverted 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 128 129 130 131 132 133 134 135
```

3. See that exactly `001` to `004` are waiting, then run them. They only add new tables next to the old ones, but leads from the website go to the new tables from here on, so do step 4 right after:

```bash
bunx supabase db push --remote --dry-run
```

```bash
bunx supabase db push --remote
```

4. Copy the data. This is one transaction: if a row is missing, or a new table has rows already, nothing is copied. Afterwards the old site can show data but save nothing, until the new one is live:

```bash
psql -h aws-1-ap-northeast-1.pooler.supabase.com -p 5432 -U postgres.zobqjcjljathvastszep -d postgres -v ON_ERROR_STOP=1 --single-transaction -f supabase/switch/copy_data.sql -f supabase/switch/finish_switch.sql
```

5. Merge `dev` into `main`, wait for Render and Vercel, and check the live site with a login of each role.
6. If the new site fails: run `supabase/switch/undo_switch.sql` with the same `psql` command and put the old `main` back. What was saved in the new tables since the switch is not copied back, except leads from the website.
7. When everything works: run `supabase/switch/put_old_tables_aside.sql` with the same `psql` command. It renames the old tables to `old_*`. After that `undo_switch.sql` no longer works. Never delete the backup or the `old_*` tables as part of this.

Setup and commands: [README](../README.md#database).

## Edge functions of the old site

Two Supabase functions, `gemini-proxy` and `growth-proxy`, hide the Gemini and Meta keys from the browser. A third one, `assistant`, is an older version of Pulse. Only the old site calls them; the server does their work now. Do not delete a function or a secret while the old site may be needed. To deploy one again, check out `86cd68ff` first:

```bash
bunx supabase functions deploy gemini-proxy --project-ref zobqjcjljathvastszep
```

```bash
bunx supabase functions deploy growth-proxy --project-ref zobqjcjljathvastszep
```

Supabase never shows a stored secret again, so do not delete one there before the new server works with its copy. A changed key goes into `supabase/functions/.env` (gitignored) and `server/.env`, then:

```bash
bunx supabase secrets set --env-file supabase/functions/.env --project-ref zobqjcjljathvastszep
```

## What to remove after go-live

Only when the new site has worked for everyone for some days:

1. The three functions, and their secrets in Supabase → Edge Functions → Secrets:

```bash
bunx supabase functions delete gemini-proxy --project-ref zobqjcjljathvastszep
```

```bash
bunx supabase functions delete growth-proxy --project-ref zobqjcjljathvastszep
```

```bash
bunx supabase functions delete assistant --project-ref zobqjcjljathvastszep
```

2. On Hostinger: everything in `public_html/`, with `php/config.php`, and the crons.
3. On your computer, after a look at what is in them: `scripts/php/config.php`, `supabase/functions/.env` and `supabase/functions/assistant/.env`.
4. In GitHub: the three `FTP_*` secrets.

## Supabase dashboard

- Authentication → URL Configuration: the live URL, `/auth?form-type=login` and `/auth?form-type=reset-password`.
- Authentication → Sign In / Providers: **Confirm email** on.
- The sign-up, invite and reset links and Google (`/auth/oauth-callback`) return to addresses in that list. The server also refuses any that are not in its `CLIENT_ORIGIN`.
- Google login: OAuth redirect `https://zobqjcjljathvastszep.supabase.co/auth/v1/callback`.

## New database, first data

Sign up → add that email as a team member (the login links itself) → Clients → Team → Projects → Posts.

## Connect Meta

**Agency, once.** One Business Portfolio, one Meta app (Marketing API, Page management, Instagram), one **system user** with full control, one long-lived token stored as `META_SYSTEM_USER_TOKEN` ([where](../README.md#keys)). Never create an app or token per client.

**Each client.**

1. Add the client in the app.
2. The client gives Digi Carotene's portfolio **partner access** to the Page, Instagram and ad account.
3. Assign those assets to the **system user** (full control).
4. Settings → Connected accounts → connect with the account ID.

Error `(#10) Application does not have permission` means step 2 or 3 was missed. A new token does not fix it.

## Connect Google Ads

**Agency, once.** A Manager account (MCC), a developer token ([API Center](https://ads.google.com/aw/apicenter)), and a Google Cloud OAuth client with a refresh token for the scope `https://www.googleapis.com/auth/adwords`. Store the four `GOOGLE_*` values ([where](../README.md#keys)).

**Each client.** Link their account under the MCC, then Settings → Connected accounts → Connect account → Google Ads with the Customer ID and the Manager ID.
