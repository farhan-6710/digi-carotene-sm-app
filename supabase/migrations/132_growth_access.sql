-- Migration 132: Growth data access in the database (docs/SECURITY.md).
-- Before this, every metric and benchmark table was open to anyone with the public key.
-- Now: the delivery team (not sales roles) sees every account; a client only their own.
-- A client may write the metrics of their own accounts, because Refetch runs in the browser.

-- Accounts. "growth_*_accounts_client_read" (110) still lets clients read their own.
drop policy if exists growth_ad_accounts_team_all on public.growth_ad_accounts;
create policy growth_ad_accounts_team_all on public.growth_ad_accounts for all to authenticated
  using ((select public.is_delivery_team())) with check ((select public.is_delivery_team()));
drop policy if exists growth_organic_accounts_team_all on public.growth_organic_accounts;
create policy growth_organic_accounts_team_all on public.growth_organic_accounts for all to authenticated
  using ((select public.is_delivery_team())) with check ((select public.is_delivery_team()));

-- Rows follow their account: the inner select runs with the user's own account access.
do $$
declare
  v_table text;
begin
  foreach v_table in array array[
    'growth_ad_campaign_daily_metrics', 'growth_ad_adsets', 'growth_ad_adset_daily_metrics',
    'growth_ad_ad', 'growth_ad_daily_metrics', 'growth_ad_asset_group_daily_metrics',
    'growth_ad_call_metrics', 'campaign_settings_snapshots', 'campaign_kpi_config', 'adset_kpi_config'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', v_table || '_all', v_table);
    execute format($p$create policy %I on public.%I for all to authenticated
      using (ad_account_id in (select id from public.growth_ad_accounts))
      with check (ad_account_id in (select id from public.growth_ad_accounts))
    $p$, v_table || '_by_account', v_table);
  end loop;

  -- Benchmarks: anyone with the account proposes one; only admins and managers activate or change it.
  foreach v_table in array array['campaign_benchmarks', 'adset_benchmarks']
  loop
    execute format('drop policy if exists %I on public.%I', v_table || '_all', v_table);
    execute format($p$create policy %I on public.%I for select to authenticated
      using (ad_account_id in (select id from public.growth_ad_accounts))
    $p$, v_table || '_read', v_table);
    execute format($p$create policy %I on public.%I for insert to authenticated with check (
      ad_account_id in (select id from public.growth_ad_accounts)
      and (status = 'pending' or (select public.current_team_role()) in ('admin', 'manager'))
    )$p$, v_table || '_propose', v_table);
    execute format($p$create policy %I on public.%I for update to authenticated
      using ((select public.current_team_role()) in ('admin', 'manager'))
      with check ((select public.current_team_role()) in ('admin', 'manager'))
    $p$, v_table || '_approve', v_table);
  end loop;
end;
$$;

drop policy if exists growth_organic_profiles_all on public.growth_organic_profiles;
create policy growth_organic_profiles_by_account on public.growth_organic_profiles for all to authenticated
  using (organic_account_id in (select id from public.growth_organic_accounts))
  with check (organic_account_id in (select id from public.growth_organic_accounts));

-- account_id here is the Instagram profile id.
drop policy if exists growth_organic_posts_metrics_all on public.growth_organic_posts_metrics;
create policy growth_organic_posts_metrics_by_profile on public.growth_organic_posts_metrics for all to authenticated
  using (account_id in (select id from public.growth_organic_profiles))
  with check (account_id in (select id from public.growth_organic_profiles));
drop policy if exists growth_organic_daily_followers_all on public.growth_organic_daily_followers;
create policy growth_organic_daily_followers_by_profile on public.growth_organic_daily_followers for all to authenticated
  using (account_id in (select id from public.growth_organic_profiles))
  with check (account_id in (select id from public.growth_organic_profiles));

-- Not used by the app today.
drop policy if exists growth_job_runs_all on public.growth_job_runs;
create policy growth_job_runs_team_read on public.growth_job_runs for select to authenticated
  using ((select public.is_delivery_team()));
