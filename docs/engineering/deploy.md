# Deploy

There is **no Node server** and **no production `.env`**. `bun run build` bakes the Vite Supabase keys into `dist/`.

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

3. **`php/`** folder as `public_html/php/` (crons + `config.php`). Do not overwrite `config.php` blindly.
4. **`brandManifest.json`** into `public_html/php/` (PHP reads the agency name from it). `docs/` is not uploaded.

Do not upload `src/`, `node_modules/`, or migrations to the web root. Run SQL in the **Supabase SQL Editor**, not on Hostinger.

## GitHub Actions deploy

Workflow: `.github/workflows/deploy.yml` (push to `main` → build → FTP to `public_html/`).

Repo **Settings → Secrets and variables → Actions** must include:

| Secret | Used for |
|--------|----------|
| `FTP_HOST` / `FTP_USERNAME` / `FTP_PASSWORD` | Hostinger FTP (use hPanel FTP hostname/IP, not a Cloudflare-proxied domain; CI uses FTPS on port 21) |
| `VITE_SUPABASE_URL` | Baked into JS at build time |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Baked into JS at build time (anon key) |
| `VITE_GROWTH_PHP_BASE_URL` | Hostinger PHP base URL, e.g. `https://digicarotene.in/php` (custom report email, meeting invites; PHP checks the user's Supabase session) |

Without the two Supabase `VITE_*` secrets, CI builds a blank app — `supabaseClient` throws and `#root` stays empty. Custom report email and meeting invites need `VITE_GROWTH_PHP_BASE_URL` (Meta/Google sync is browser TypeScript — no PHP).

## After deploy

Supabase dashboard: add the live site URL and `/auth?form-type=reset-password` to Auth URL allow-list. Google OAuth: authorized redirect `https://<project-ref>.supabase.co/auth/v1/callback`.

Meta + Google Ads connect and on-demand refetch: [growth-integrations.md](./growth-integrations.md).

The Growth assistant is a Supabase Edge Function (`supabase/functions/assistant`). It is not part of the FTP deploy; set its `GEMINI_API_KEY` secret once, and redeploy after any change in that folder:

```bash
bunx supabase functions deploy assistant --project-ref <project-ref>
```

### Hostinger cron Commands

| Job | Command script |
| --- | --- |
| Post digest | `public_html/php/send_midnight_post_digest.php` |
| Task digest | `public_html/php/send_midnight_task_digest.php` |
| Sales reminders (every 5 min) | `public_html/php/send_sales_reminders.php` |
| Sales overdue digest (10:00 IST) | `public_html/php/send_sales_digest.php` |
| CRM purge (daily) | `public_html/php/purge_crm_expired.php` |

Growth sync is browser TypeScript, not PHP. `send_custom_report.php` and `send_meeting_invite.php` are called from the app.
