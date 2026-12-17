# Deploy

There is **no Node server** and **no `.env`**. Keys live in one file: `config.php` (template `scripts/php/config.example.php`, gitignored).

- **Production:** `public_html/php/config.php`, edited in the Hostinger file manager. Deploy never uploads or deletes it.
- **Local:** `scripts/php/config.php`. `bun run dev` runs `public-config.php` with the `php` CLI.
- **Browser:** `index.html` loads `/php/public-config.php`, which sets `window.__APP_CONFIG__` to only `supabase_url` and `supabase_publishable_key`. `dist/` holds no keys, so a key change needs no rebuild.

## What to upload

Upload to the web root (`public_html/`):

1. **Everything inside `dist/`** after `bun run build` (`index.html`, `assets/`, etc.).
2. **Root `.htaccess`** from the repo (SPA fallback so React Router paths work).

`docs/` is uploaded to `public_html/docs/` (owner's choice; the repo is public anyway). There is no cron. `public_html/php/` holds `config.php` (keys), `public-config.php` (public Supabase values) and an `.htaccess` that blocks everything else.

Do not upload `src/`, `node_modules/`, or migrations to the web root. Apply database changes with `bun run db:push` (see [DATABASE.md](./DATABASE.md)), not on Hostinger.

## GitHub Actions deploy

Workflow: `.github/workflows/deploy.yml` (push to `main` → build → FTP to `public_html/`).

Deploys are on. Every push to `main` updates the live site. Check a run with `gh run list --limit 3`; an upload can take about 8 minutes.

To pause, add `if: false` under `build-and-deploy:` in the workflow and push. To resume, delete that line and push.

If a run fails with `connect ETIMEDOUT …:21`, Hostinger refused the FTP connection and nothing was uploaded; re-run it or push again.

Repo **Settings → Secrets and variables → Actions** must include:

| Secret | Used for |
|--------|----------|
| `FTP_HOST` / `FTP_USERNAME` / `FTP_PASSWORD` | Hostinger FTP (use hPanel FTP hostname/IP, not a Cloudflare-proxied domain; CI uses FTPS on port 21) |

No app keys are GitHub secrets. If `config.php` is missing a Supabase value, the app stays blank (`supabaseClient` throws).

## After deploy

Supabase dashboard: add the live site URL and `/auth?form-type=reset-password` to Auth URL allow-list. Google OAuth: authorized redirect `https://zobqjcjljathvastszep.supabase.co/auth/v1/callback`.

Meta + Google Ads connect and on-demand refetch: [GROWTH.md](./GROWTH.md).

The Growth assistant is a Supabase Edge Function (`supabase/functions/assistant`). It is not part of the FTP deploy; set its `GEMINI_API_KEY` secret once, and redeploy after any change in that folder:

```bash
bunx supabase functions deploy assistant --project-ref zobqjcjljathvastszep
```

### Growth proxy

`supabase/functions/growth-proxy` makes every Meta and Google call for Growth with the agency tokens ([GROWTH.md](./GROWTH.md)). It is not part of the FTP deploy. Its secrets go in `supabase/functions/.env` (gitignored, never committed):

```
META_SYSTEM_USER_TOKEN=
GOOGLE_ADS_DEVELOPER_TOKEN=
GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=
GOOGLE_OAUTH_REFRESH_TOKEN=
```

```bash
bunx supabase secrets set --env-file supabase/functions/.env --project-ref zobqjcjljathvastszep
```

```bash
bunx supabase functions deploy growth-proxy --project-ref zobqjcjljathvastszep
```

Redeploy after any change in that folder. A token change needs only `secrets set`.

The first rollout finished on 2026-12-17: the Meta token is set, and migration `130` dropped the token columns from the database. The function secrets are now the only copy the app uses.

The Google values are not set, because no Google account is connected. Before connecting the first one, take them from Google Ads API Center (developer token) and Google Cloud (OAuth client and refresh token): [GROWTH.md](./GROWTH.md#google-ads--agency-setup-once).

Migrations: [DATABASE.md](./DATABASE.md) (`bun run db:push`).

