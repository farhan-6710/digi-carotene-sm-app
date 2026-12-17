-- Migration 130: Meta and Google tokens leave the database.
-- The agency uses one Meta system user token and one set of Google Ads secrets for every
-- client. They now live only in the `growth-proxy` Edge Function secrets, which calls Meta
-- and Google for the browser. Before this, any signed-in client could read them from their
-- own Growth account rows.
-- Apply only after the app that uses `growth-proxy` is live (docs/DEPLOY.md).

alter table public.growth_organic_accounts
  drop column if exists access_token;

alter table public.growth_organic_profiles
  drop column if exists access_token;

alter table public.growth_ad_accounts
  drop column if exists access_token,
  drop column if exists developer_token,
  drop column if exists oauth_client_id,
  drop column if exists oauth_client_secret,
  drop column if exists oauth_refresh_token;
