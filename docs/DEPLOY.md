# Deploy and setup

**Live since 2026-12-23** at [digicarotene.in](https://digicarotene.in). The client runs on Vercel, the Express server on Render, and the data is in Supabase. Organisations are not live yet ([status](./TASKS.md)).

## Where everything runs

| What | Service | Account | Address or name |
|------|---------|---------|-----------------|
| Client (`client/`) | Vercel, Hobby plan | **info@digicarotene.com** | project `digi-carotene-sm-app`, https://digicarotene.in |
| Server (`server/`) | Render, Free plan | **info@digicarotene.com** | service `digi-carotene-sm-app`, https://digi-carotene-sm-app.onrender.com |
| Pinger that keeps the server awake | UptimeRobot, free plan | **info@digicarotene.com** | one monitor on `/health` of the server |
| Database, logins | Supabase | **Farhan's account** | project `zobqjcjljathvastszep`, Tokyo |
| Code | GitHub, public | **Farhan's account** (`farhan-6710`) | [digi-carotene-sm-app](https://github.com/farhan-6710/digi-carotene-sm-app) |
| DNS of `digicarotene.in` | Hostinger | **info@digicarotene.com** | [records](#domain); the domain itself is registered at GoDaddy |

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
| Instances | 1. Live connections, which Growth account is being loaded, who got a lead email in the last 10 minutes, who got an email about which task comment, and how many emails each organisation sent today are kept in memory |
| Environment | the values below ([where to get them](../README.md#keys)). Do not set `PORT`: Render does that |

| Value on Render | Without it |
|-----------------|------------|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | the server does not start |
| `CLIENT_ORIGIN=https://digicarotene.in` | the browser blocks every request, and nobody can sign in. The buttons in emails open the first address |
| `BUN_VERSION` (the local `bun --version`) | Render picks its own version |
| `GEMINI_API_KEY` | Pulse does not answer |
| `RESEND_API_KEY`, `EMAIL_FROM` | no meeting invites, email alerts and reports by email |
| `ORGANISATION_KEYS_SECRET` | organisations can't save their Meta and Google Ads keys, and no numbers load |

`ORGANISATION_KEYS_SECRET` is made with `openssl rand -hex 32`, another one for each environment. Keep a copy in a safe place: when it is lost or changed, every organisation has to enter its keys again.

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

| Name | Record (Vercel) |
|------|-----------------|
| `@` | `A` `216.198.79.1` |
| `www` | `CNAME` `1e1625100f116540.vercel-dns-017.com` |

All other records are for email and Resend. Leave them alone.

## Desktop app

The client in a Tauri window, copied from DayFlow (`apps/web/client/src-tauri`). Building it needs Rust, on the system you build for (macOS or Windows). Nothing of it is in the repository yet: `tauri icon` makes the icons from a square picture of the logo.

- Local: `bun run tauri:dev` in `client/`, with the server running.
- Release: set the new version in `tauri.conf.json`, `Cargo.toml` and `Cargo.lock` in `client/src-tauri/`, then run this in `client/`. The address must be given, because without it the client calls `http://localhost:4000`:

```bash
VITE_API_URL=https://digi-carotene-sm-app.onrender.com bun run tauri:build
```

| Must match | Where |
|------------|-------|
| `tauri://localhost,http://tauri.localhost` | added to `CLIENT_ORIGIN` on Render and in `server/.env` |
| The Render address (`https` and `wss`) | `csp` in `tauri.conf.json` |
| `https://digicarotene.in/auth/desktop-oauth-bridge` | Supabase → Authentication → URL Configuration. Google sign-in on the desktop returns through this page |

The app is not signed, so macOS and Windows warn on the first open.

To copy for Google sign-in: `useTauriOAuthDeepLink`, `oauthDesktop.js`, `platform.js` and `DesktopOAuthBridgePage`, with the link scheme `digicarotene://`. The bridge page must be on the live site before the app is built. What behaves differently in a desktop window:

- Share, task and email links are built from `https://digicarotene.in`, not from the window's own address.
- Links that open a new tab must open in the normal browser.
- CSV and PDF exports may do nothing. Test each on macOS and Windows, and save through Tauri where needed.

## Database migrations

The four files in `supabase/migrations/` build the whole database: `001` tables, `002` functions and triggers, `003` access rules, `004` what a new organisation starts with. **They are only for an empty database.** The files from before are in Git (`git log --diff-filter=D -- supabase/migrations scripts/migrations`).

During the refactor no others are added (owner, 2026-12-24). A change goes straight into them, and the owner runs the same change once on the live database, in the Supabase SQL Editor. Both must give the same database. `001` also turns on the extension `btree_gist` for the shoot times, and `002` `pg_cron` for the morning job. `supabase db push` does not see such a change, because it knows only the numbers of the files.

**Organisations** come to the live database with a script of its own. It is not in the repository (Git ignores `*.private.sql`). `server/test/database/liveScript.test.js` compares its result with the four files, and is skipped where the script is missing.

The tables from before the `dc_` tables were deleted on 2026-12-26. Their data is only in the owner's backup: never delete it without asking the owner.

Commands: [README](../README.md#database).

## What to remove of the old site

The site from before the refactor (last commit `86cd68ff`, in the branch `archive/2026-12`) does not work with the new tables, so nothing of it is needed any more:

1. The secrets in Supabase → Edge Functions → Secrets. The functions themselves are deleted.
2. On Hostinger: everything in `public_html/`, with `php/config.php`, and the crons.
3. On your computer, after a look at what is in them: `scripts/php/config.php`, `supabase/functions/.env` and `supabase/functions/assistant/.env`.
4. In GitHub: the three `FTP_*` secrets.

## Supabase dashboard

- Authentication → URL Configuration: the live URL, `/auth?form-type=login` and `/auth?form-type=reset-password`.
- Authentication → Sign In / Providers: **Confirm email** on.
- The sign-up, invite and reset links and Google (`/auth/oauth-callback`) return to addresses in that list. The server also refuses any that are not in its `CLIENT_ORIGIN`.
- Google login: OAuth redirect `https://zobqjcjljathvastszep.supabase.co/auth/v1/callback`.

## New database, first data

Run the four files in their order in the SQL Editor. Then sign up in the app and choose "Create organisation": it makes the organisation with its first roles, CRM settings and picklists, and you as its admin.

Then in the app: Settings → Organisation → Team → Clients → Projects → Posts.

## Test project

Try changes of the database, and everything with two organisations, in a second Supabase project, never on the live data.

1. Fill the new project as [above](#new-database-first-data). In Authentication, set the Site URL to `http://localhost:5173` and keep **Confirm email** on.
2. Copy `server/.env.example` to `server/.env.testproject` (Git ignores it), and fill in the values of the test project and an `ORGANISATION_KEYS_SECRET` of its own.
3. Start the server in `server/`:

```bash
bun --env-file=.env.testproject index.js
```

4. Start the client in `client/`. With `--strictPort` it stops when port 5173 is in use, because the server accepts only that address:

```bash
VITE_API_URL=http://localhost:4000 bun run dev --strictPort
```

## Pause an organisation

Only the owner of the app can do it, in the SQL Editor. Find the id first, because two organisations can have the same name:

```sql
select id, organisation_name, email, is_active from dc_organisations order by created_at;
```

```sql
update dc_organisations set is_active = false where id = 'the id';
```

`true` opens it again. What happens meanwhile: [EDGE_CASES](./EDGE_CASES.md#organisations).
