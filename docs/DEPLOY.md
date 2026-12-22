# Deploy and setup

The [refactor](./ARCHITECTURE.md#the-refactor) adds an Express server on Render, moves the client from Hostinger to Vercel, and removes the edge functions and all PHP. Both are gone from `dev`. The live site still runs the version from before it, with its code on `main`: do not merge `dev` into `main` until the server below runs, because login already needs it.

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

**Vercel:** add `VITE_API_URL` with the Render address, without `/` at the end. The build puts it in the client, so deploy again after changing it. Delete `deploy.yml` before `dev` is merged into `main`: it copies PHP files that are gone, so it would fail and upload nothing.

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

## How the live site works until go-live

This section describes `main`. The app is a **static site** (HTML, CSS, JS) on the **Digi Carotene Hostinger account**, served at [digicarotene.in](https://digicarotene.in). There is no Node server and no `.env`.

1. You push to `main`.
2. GitHub Actions (`.github/workflows/deploy.yml`) runs `bun run build` in `client/`, adds the PHP key loader and `docs/`, and uploads `client/dist/` to `public_html/` over FTPS. Nothing else is needed.
3. In the browser, `index.html` loads `/php/public-config.php`. It reads `config.php` on the server and hands over only the two public Supabase values. Then the app starts and talks to Supabase.

| On the server | Comes from |
|---------------|------------|
| `index.html`, `assets/`, icons | the build |
| `.htaccess` | `client/public/.htaccess`, copied by the build. **Required:** without it, refreshing any page except the home page gives a 404 |
| `php/public-config.php`, `php/.htaccess` | `scripts/php/` on `main`. The `.htaccess` blocks every other file in that folder |
| `php/config.php` | **created by hand in the Hostinger file manager.** Deploys never upload, change or delete it |
| `docs/` | the repo (public anyway) |

`client/dist/` holds no keys, so changing a key needs no rebuild. If `config.php` lacks a Supabase value, pages with data do not open.

## Deploys

- Check: `gh run list --limit 3`. The first upload after many changes can take about 8 minutes.
- `connect ETIMEDOUT …:21`: Hostinger refused the FTP connection and nothing was uploaded. Run `gh run rerun <id> --failed`.
- Pause: add `if: false` under `build-and-deploy:` and push. Resume: remove it and push.
- **Not part of a push:** database migrations. Run migrations by hand, **before** pushing app code that needs them.

## Keys

Names, purpose and where to get each: [README](../README.md#keys). The live site has its own in `config.php`, on Hostinger in `public_html/php/`. A local `scripts/php/config.php` is not used any more. `FTP_HOST` is the FTP host or IP from hPanel, not the site's own domain.

## Database migrations

Files are `supabase/migrations/NNN_<name>.sql`, numbered in order. Never edit an applied one. `001`–`111` in `scripts/migrations/` were applied by hand; add nothing there.

Setup and commands: [README](../README.md#database).

## Edge functions of the live site

Two Supabase functions, `gemini-proxy` and `growth-proxy`, hide the Gemini and Meta keys from the browser. Only the live site calls them; on `dev` the server does their work with the keys in `server/.env`. Their code is on `main`, and in the history of `dev` (`git log --diff-filter=D -- supabase/functions`). Do not delete a function or a secret before go-live. To deploy one again, check out `main` first:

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

1. The two functions, and their secrets in Supabase → Edge Functions → Secrets:

```bash
bunx supabase functions delete gemini-proxy --project-ref zobqjcjljathvastszep
```

```bash
bunx supabase functions delete growth-proxy --project-ref zobqjcjljathvastszep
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
4. Growth → Manage Accounts → connect with the account ID.

Error `(#10) Application does not have permission` means step 2 or 3 was missed. A new token does not fix it.

## Connect Google Ads

**Agency, once.** A Manager account (MCC), a developer token ([API Center](https://ads.google.com/aw/apicenter)), and a Google Cloud OAuth client with a refresh token for the scope `https://www.googleapis.com/auth/adwords`. Store the four `GOOGLE_*` values ([where](../README.md#keys)).

**Each client.** Link their account under the MCC, then Manage Accounts → Connect Ad Account → Google with the Customer ID and the Manager ID.
