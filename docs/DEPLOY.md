# Deploy and setup

**Live since 2026-12-23** at [digicarotene.in](https://digicarotene.in). The client runs on Vercel, the Express server on Render, and the data is in Supabase.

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

## This release: the roles

In this order, because the old app needs what the second script removes:

1. Paste `supabase/switch/roles_1_add.sql` into the Supabase SQL Editor and run it. The app that is live keeps working.
2. Push `dev` to `main`, wait for Render and Vercel, and check the app with a few roles.
3. Run `supabase/switch/roles_2_remove_old.sql` the same way. After it the old version of the app no longer works with this database, so do it only when the new one is fine.

Both scripts do all of it or nothing, and can run twice. Delete them when all three steps are done: `migrations/` already holds the result.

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
| Environment | the values below ([where to get them](../README.md#keys)). Do not set `PORT`: Render does that |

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

| Name | Record (Vercel) |
|------|-----------------|
| `@` | `A` `216.198.79.1` |
| `www` | `CNAME` `1e1625100f116540.vercel-dns-017.com` |

All other records are for email and Resend. Leave them alone.

## Desktop app

The client in a Tauri window, copied from DayFlow (`apps/web/client/src-tauri`). Building it needs Rust, on the system you build for (macOS or Windows).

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

The four files in `supabase/migrations/` build the whole database: `001` tables, `002` functions and triggers, `003` access rules, `004` starting data. The files from before are in Git (`git log --diff-filter=D -- supabase/migrations scripts/migrations`).

During the refactor no others are added (owner, 2026-12-24). A change goes straight into them, and the owner runs the same change once on the live database, in the Supabase SQL Editor. Both must give the same database. `002` also turns on the extension `pg_cron` for the morning job. `supabase db push` does not see such a change, because it knows only the numbers of the files.

### The old tables

Since 2026-12-24 the app uses the `dc_` tables. The 71 tables from before are still there, and nobody can save in them.

- **The way back,** as long as they exist: run `supabase/switch/undo_switch.sql` with `psql`, and put `main` back to `00d4909a`, the last commit for the old tables. Only the branch `archive/2026-12` still has that commit, so keep the branch as long as the old tables. Everything saved since the switch is then lost, except leads from the website.
- **Delete them** when the owner says so: `supabase/switch/drop_old_tables.sql`, with the command below in the project root. It also deletes their functions, and stops without deleting anything when something still needs them. It can't be undone, and some old data, such as the CRM import backups, is then only in the owner's backup. Put a copy of that backup in a second private place first.

  ```bash
  psql -h aws-1-ap-northeast-1.pooler.supabase.com -p 5432 -U postgres.zobqjcjljathvastszep -d postgres -v ON_ERROR_STOP=1 --single-transaction -f supabase/switch/drop_old_tables.sql
  ```

- After that, both scripts can go. Never delete the backup without asking the owner.

Commands: [README](../README.md#database).

## What to remove of the old site

The site from before the refactor (last commit `86cd68ff`, in the same branch) does not work with the new tables, so nothing of it is needed any more:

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

Sign up, then add yourself as the first admin in the SQL Editor, with your own name and email. The login links itself:

```sql
insert into dc_team_members (member_name, email, role_id)
select 'Your name', 'you@example.com', id from dc_roles where is_admin;
```

Then in the app: Team → Clients → Projects → Posts.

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
