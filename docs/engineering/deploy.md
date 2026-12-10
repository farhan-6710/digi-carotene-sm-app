# Deploy

There is **no Node server** and **no `.env`**. Keys live in one file: `config.php` (template `scripts/php/config.example.php`, gitignored).

- **Production:** `public_html/php/config.php`, edited in the Hostinger file manager. Deploy never uploads or deletes it.
- **Local:** `scripts/php/config.php`. `bun run dev` runs `public-config.php` with the `php` CLI.
- **Browser:** `index.html` loads `/php/public-config.php`, which sets `window.__APP_CONFIG__` to only `supabase_url` and `supabase_publishable_key`. `dist/` holds no keys, so a key change needs no rebuild.

## What to upload

Upload to the web root (`public_html/`):

1. **Everything inside `dist/`** after `bun run build` (`index.html`, `assets/`, etc.).
2. **Root `.htaccess`** from the repo (SPA fallback so React Router paths work):

```apache
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_FILENAME} !-l
RewriteRule . /index.html [L]
</IfModule>
```

`docs/` is not uploaded. There is no PHP and no cron. `public_html/php/` holds `config.php` (keys), `public-config.php` (public Supabase values) and an `.htaccess` that blocks everything else: [php-features.md](./php-features.md).

Do not upload `src/`, `node_modules/`, or migrations to the web root. Apply database changes with `bun run db:push` (see [database.md](./database.md)), not on Hostinger.

## GitHub Actions deploy

Workflow: `.github/workflows/deploy.yml` (push to `main` → build → FTP to `public_html/`).

Repo **Settings → Secrets and variables → Actions** must include:

| Secret | Used for |
|--------|----------|
| `FTP_HOST` / `FTP_USERNAME` / `FTP_PASSWORD` | Hostinger FTP (use hPanel FTP hostname/IP, not a Cloudflare-proxied domain; CI uses FTPS on port 21) |

No app keys are GitHub secrets. If `config.php` is missing a Supabase value, the app stays blank (`supabaseClient` throws).

## After deploy

Supabase dashboard: add the live site URL and `/auth?form-type=reset-password` to Auth URL allow-list. Google OAuth: authorized redirect `https://zobqjcjljathvastszep.supabase.co/auth/v1/callback`.

Meta + Google Ads connect and on-demand refetch: [growth-integrations.md](./growth-integrations.md).

The Growth assistant is a Supabase Edge Function (`supabase/functions/assistant`). It is not part of the FTP deploy; set its `GEMINI_API_KEY` secret once, and redeploy after any change in that folder:

```bash
bunx supabase functions deploy assistant --project-ref zobqjcjljathvastszep
```

Migrations: [database.md](./database.md) (`bun run db:push`).

