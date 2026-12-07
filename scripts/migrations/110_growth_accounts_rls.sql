-- 110: Lock down growth account rows (they hold Meta / Google tokens).
-- Before: "for all to anon, authenticated using (true)" (016 / 077) — anyone with the
-- public anon key could read, change or delete tokens.
-- After: team profiles have full access; client profiles can only read their own
-- client's accounts; anon has no access.
-- After applying: rotate the Meta and Google tokens stored in these tables.

drop policy if exists "growth_organic_accounts_all" on public.growth_organic_accounts;
drop policy if exists "growth_ad_accounts_all" on public.growth_ad_accounts;

create policy "growth_organic_accounts_team_all"
  on public.growth_organic_accounts for all to authenticated
  using (public.is_team_profile())
  with check (public.is_team_profile());

create policy "growth_organic_accounts_client_read"
  on public.growth_organic_accounts for select to authenticated
  using (client_id = public.current_profile_client_id());

create policy "growth_ad_accounts_team_all"
  on public.growth_ad_accounts for all to authenticated
  using (public.is_team_profile())
  with check (public.is_team_profile());

create policy "growth_ad_accounts_client_read"
  on public.growth_ad_accounts for select to authenticated
  using (client_id = public.current_profile_client_id());
