-- Step 2 of 2: run once in the Supabase SQL Editor, AFTER the deploy, when the new server and the new client are live.
-- A second run changes nothing. It removes the old column priority: sort_order has the same numbers since step 1.
begin;

do $$
begin
  if not exists (select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dc_assignment_rules' and column_name = 'sort_order') then
    raise exception 'Run sort_order_1_before_deploy.sql first. Nothing was changed.';
  end if;
end;
$$;

drop trigger if exists old_app_content_order on public.dc_production_plan_items;
drop function if exists public.dc_old_app_content_order();
drop trigger if exists old_app_rule_order on public.dc_assignment_rules;
drop function if exists public.dc_old_app_rule_order();
alter table public.dc_assignment_rules drop column if exists priority;

commit;
