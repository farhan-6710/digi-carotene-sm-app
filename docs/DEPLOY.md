# Deploy and setup

The [refactor](./ARCHITECTURE.md#the-refactor) adds an Express server on Render, moves the client from Hostinger to Vercel, and removes the edge functions and all PHP. The live site still runs the version from before it: do not merge `dev` into `main` until the server below runs, because login already needs it.

## The server

Locally: copy `server/.env.example` to `server/.env`, then `bun run dev` in `server/` ([README](../README.md#setup)). A missing Supabase value stops it at startup with the name of the value.

| Part | Runs on |
|------|---------|
| Client (`client/`) | Vercel, deployed from `main`. Its only value is `VITE_API_URL`. Until go-live: Hostinger |
| Server (`server/`) | Render |
| Database, logins, files | Supabase, unchanged |
| Pinger | UptimeRobot calls the server's `/health` every 5 minutes, so a free server does not go to sleep |

Work happens on `dev`. Only a push to `main` goes live, for the client and the server.

**Render**, one Web Service:

| Setting | Value |
|---------|-------|
| Branch | `main` |
| Root Directory | `server` |
| Build Command | `bun install --frozen-lockfile` |
| Start Command | `bun run start` |
| Health Check Path | `/health` |
| Region | Singapore, the nearest to Supabase in Tokyo. It cannot be changed later |
| Instances | 1. Live connections, and which Growth account is being loaded, are kept in memory |
| Environment | every value in `server/.env.example`, with `CLIENT_ORIGIN=https://digicarotene.in`, plus `BUN_VERSION` (the local `bun --version`). Do not set `PORT`: Render does that |

A free Render workspace gets 750 hours a month for all its free services together, and one server that never sleeps uses about 744. DayFlow already uses them, so this server needs its own Render workspace or a paid instance.

**UptimeRobot:** one HTTP monitor on `https://<render address>/health`, every 5 minutes.

**Vercel:** add `VITE_API_URL` with the Render address, without `/` at the end. The build puts it in the client, so deploy again after changing it. `deploy.yml` must be deleted before `dev` is merged into `main`, or it uploads the new client to Hostinger.

## Desktop app, after the refactor

The client in a Tauri window, copied from DayFlow (`apps/web/client/src-tauri`). Building it needs Rust, on the system you build for (macOS or Windows).

- Local: `bun run tauri:dev` in `client/`, with the server running.
- Release: set the new version in `tauri.conf.json`, `Cargo.toml` and `Cargo.lock` in `client/src-tauri/`, then run this in `client/`. The address must be given, because `client/.env` points to your own computer:

```bash
VITE_API_URL=https://<render address> bun run tauri:build
```

| Must match | Where |
|------------|-------|
| `tauri://localhost,http://tauri.localhost` | added to `CLIENT_ORIGIN` on Render and in `server/.env` |
| The Render address (`https` and `wss`) and the Supabase address, for file uploads | `csp` in `tauri.conf.json` |
| `https://digicarotene.in/auth/desktop-oauth-bridge` | Supabase → Authentication → URL Configuration. Google sign-in on the desktop returns through this page |

The app is not signed, so macOS and Windows warn on the first open.

## How hosting works

The app is a **static site** (HTML, CSS, JS) on the **Digi Carotene Hostinger account**, served at [digicarotene.in](https://digicarotene.in). There is no Node server and no `.env`.

1. You push to `main`.
2. GitHub Actions (`.github/workflows/deploy.yml`) runs `bun run build` in `client/`, adds the PHP key loader and `docs/`, and uploads `client/dist/` to `public_html/` over FTPS. Nothing else is needed.
3. In the browser, `index.html` loads `/php/public-config.php`. It reads `config.php` on the server and hands over only the two public Supabase values. Then the app starts and talks to Supabase.

| On the server | Comes from |
|---------------|------------|
| `index.html`, `assets/`, icons | the build |
| `.htaccess` | `client/public/.htaccess`, copied by the build. **Required:** without it, refreshing any page except the home page gives a 404 |
| `php/public-config.php`, `php/.htaccess` | `scripts/php/`. The `.htaccess` blocks every other file in that folder |
| `php/config.php` | **created by hand in the Hostinger file manager.** Deploys never upload, change or delete it |
| `docs/` | the repo (public anyway) |

`client/dist/` holds no keys, so changing a key needs no rebuild. If `config.php` lacks a Supabase value, pages with data do not open.

## Deploys

- Check: `gh run list --limit 3`. The first upload after many changes can take about 8 minutes.
- `connect ETIMEDOUT …:21`: Hostinger refused the FTP connection and nothing was uploaded. Run `gh run rerun <id> --failed`.
- Pause: add `if: false` under `build-and-deploy:` and push. Resume: remove it and push.
- **Not part of a push:** database migrations and edge functions. Run them by hand, **before** pushing app code that needs them.

## Keys

Names, purpose and where to get each: [README](../README.md#keys). Site keys live in `config.php`: on the server in `public_html/php/`, locally in `scripts/php/` (gitignored). `FTP_HOST` is the FTP host or IP from hPanel, not the site's own domain.

## Database migrations

Files are `supabase/migrations/NNN_<name>.sql`, numbered in order. Never edit an applied one. `001`–`111` in `scripts/migrations/` were applied by hand; add nothing there.

Setup and commands: [README](../README.md#database).

## Edge functions

Two small Supabase functions, each there only because a key must stay off the browser ([ARCHITECTURE.md](./ARCHITECTURE.md#edge-functions)). Only the live site still uses `growth-proxy`; on `dev` the server does its work, with the keys in `server/.env`. Redeploy one after changing its folder or `_shared/`:

```bash
bunx supabase functions deploy gemini-proxy --project-ref zobqjcjljathvastszep
```

```bash
bunx supabase functions deploy growth-proxy --project-ref zobqjcjljathvastszep
```

Their secrets go in `supabase/functions/.env` (gitignored; copy `.env.example`), and also in `server/.env` for the new server. Supabase never shows a stored secret again, so do not delete one there before the new server works with its copy. A key change needs only this:

```bash
bunx supabase secrets set --env-file supabase/functions/.env --project-ref zobqjcjljathvastszep
```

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
4. Growth → Manage Accounts → connect with the account ID.

Error `(#10) Application does not have permission` means step 2 or 3 was missed. A new token does not fix it.

## Connect Google Ads

**Agency, once.** A Manager account (MCC), a developer token ([API Center](https://ads.google.com/aw/apicenter)), and a Google Cloud OAuth client with a refresh token for the scope `https://www.googleapis.com/auth/adwords`. Store the four `GOOGLE_*` values ([where](../README.md#keys)).

**Each client.** Link their account under the MCC, then Manage Accounts → Connect Ad Account → Google with the Customer ID and the Manager ID.
