# Deploy and setup

The client runs on Vercel and the Express server on Render. Both deploy from `main`. Until the domain points to Vercel, `digicarotene.in` still shows the [old site on Hostinger](#the-old-site-on-hostinger).

## The server

Locally: copy `server/.env.example` to `server/.env`, then `bun run dev` in `server/` ([README](../README.md#setup)). A missing Supabase value stops it at startup with the name of the value.

| Part | Runs on |
|------|---------|
| Client (`client/`) | Vercel, deployed from `main`. Its only value is `VITE_API_URL` |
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

A free Render workspace gets 750 hours a month for all its free services together, and one server that never sleeps uses about 744. DayFlow already uses them, so this server needs its own Render workspace or a paid instance.

**UptimeRobot:** one HTTP monitor on `https://<render address>/health`, every 5 minutes.

**Vercel**, one project from this repository:

- Root Directory: the project root, not `client`. `vercel.json` there holds the build settings and sends every address to `index.html`, so a refresh works on any page.
- Environment: `VITE_API_URL` with the Render address, without `/` at the end. The build puts it in the client, so deploy again after changing it.
- **Automatic deploys are paused:** `git.deploymentEnabled` is `false` in `vercel.json`. When the server runs and `VITE_API_URL` is set, change it to `{ "dev": false }`: then every push to `main` deploys, and `dev` does not. The server refuses the addresses of other branches.

**Go live, in this order:**

1. Render, then open `https://<render address>/health`: it answers `{"status":"ok"}`.
2. Vercel, with that address in `VITE_API_URL`.
3. Add the `vercel.app` address to `CLIENT_ORIGIN` on Render, after a comma, and sign in there with email and password. Google sign-in works only on the real domain.
4. Add `digicarotene.in` to the project in Vercel. It shows the DNS records to set. Change them in **Hostinger's DNS settings**: only the website records, never the email ones (MX, SPF, DKIM). The domain is registered at GoDaddy; do not change its nameservers.
5. Check Google sign-in on `digicarotene.in`, then take the `vercel.app` address out of `CLIENT_ORIGIN`.

**Going back:** the database is the same for both versions, so point the website records at Hostinger again. The old site and the edge functions must still exist.

## Desktop app, after go-live

The client in a Tauri window, copied from DayFlow (`apps/web/client/src-tauri`). Building it needs Rust, on the system you build for (macOS or Windows).

- Local: `bun run tauri:dev` in `client/`, with the server running.
- Release: set the new version in `tauri.conf.json`, `Cargo.toml` and `Cargo.lock` in `client/src-tauri/`, then run this in `client/`. The address must be given, because without it the client calls `http://localhost:4000`:

```bash
VITE_API_URL=https://<render address> bun run tauri:build
```

| Must match | Where |
|------------|-------|
| `tauri://localhost,http://tauri.localhost` | added to `CLIENT_ORIGIN` on Render and in `server/.env` |
| The Render address (`https` and `wss`) and the Supabase address, for file uploads | `csp` in `tauri.conf.json` |
| `https://digicarotene.in/auth/desktop-oauth-bridge` | Supabase → Authentication → URL Configuration. Google sign-in on the desktop returns through this page |

The app is not signed, so macOS and Windows warn on the first open.

## The old site on Hostinger

The static version from before the refactor (last commit `86cd68ff`), on the **Digi Carotene Hostinger account** in `public_html/`. Its keys are in `php/config.php` there. Nothing updates it any more: a push to `main` no longer uploads to Hostinger. It stays until [the clean-up](#what-to-remove-after-go-live), as the way back.

## Deploys

Migrations are **not part of a push**. Run them by hand, **before** pushing app code that needs them.

## Keys

Names, purpose and where to get each: [README](../README.md#keys).

## Database migrations

Files are `supabase/migrations/NNN_<name>.sql`, numbered in order. Never edit an applied one. `001`–`111` in `scripts/migrations/` were applied by hand; add nothing there.

Setup and commands: [README](../README.md#database).

## Edge functions of the old site

Two Supabase functions, `gemini-proxy` and `growth-proxy`, hide the Gemini and Meta keys from the browser. Only the old site calls them; the server does their work now. Do not delete a function or a secret while the old site may be needed. To deploy one again, check out `86cd68ff` first:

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
