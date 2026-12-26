-- Step 1 of 2: run once in the Supabase SQL Editor, BEFORE the deploy. A second run changes nothing.
-- Assignment rules and the contents of a plan get sort_order: the lowest number comes first. Every row keeps the place
-- that it has on the screen today. The app that is live now keeps working, because the column priority stays until step 2.
begin;

do $$
begin
  if not exists (select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dc_assignment_rules' and column_name = 'priority') then
    raise exception 'Step 2 has already run, so there is nothing left to do. Nothing was changed.';
  end if;
end;
$$;

-- The places of today: contents by age, rules by priority. Nobody edited these rows, so updated_at stays as it is
do $$
begin
  if not exists (select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dc_production_plan_items' and column_name = 'sort_order') then
    alter table public.dc_production_plan_items add column sort_order integer not null default 0;
    alter table public.dc_production_plan_items disable trigger set_updated_at;
    update public.dc_production_plan_items i set sort_order = place.number
    from (select id, row_number() over (partition by production_plan_id order by created_at, id) as number
      from public.dc_production_plan_items) place
    where place.id = i.id;
    alter table public.dc_production_plan_items enable trigger set_updated_at;

    alter table public.dc_assignment_rules add column sort_order integer not null default 0;
    alter table public.dc_assignment_rules disable trigger set_updated_at;
    update public.dc_assignment_rules set sort_order = priority;
    alter table public.dc_assignment_rules enable trigger set_updated_at;
  end if;
end;
$$;

-- Only until step 2: the old app does not know sort_order. So content that it adds goes to the end of its plan
create or replace function public.dc_old_app_content_order()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  select coalesce(max(sort_order), 0) + 1 into new.sort_order
  from public.dc_production_plan_items where production_plan_id = new.production_plan_id;
  return new;
end;
$$;
create or replace trigger old_app_content_order before insert on public.dc_production_plan_items
  for each row when (new.sort_order = 0) execute function public.dc_old_app_content_order();

-- Only until step 2: the old app saves priority and the new app sort_order. Each change goes to both
create or replace function public.dc_old_app_rule_order()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.sort_order <> 0 or tg_op = 'UPDATE' and new.sort_order <> old.sort_order then
    new.priority := new.sort_order;
  else
    new.sort_order := new.priority;
  end if;
  return new;
end;
$$;
create or replace trigger old_app_rule_order before insert or update on public.dc_assignment_rules
  for each row execute function public.dc_old_app_rule_order();

revoke execute on function public.dc_old_app_content_order, public.dc_old_app_rule_order from public, anon, authenticated;

-- The shared page of a plan shows the contents in the new order
create or replace function public.dc_fetch_shared_production_plan(p_token text)
returns json
language sql
stable security definer
set search_path = public
as $$
  select json_build_object(
    'plan', json_build_object('id', pl.id, 'plan_name', pl.plan_name, 'plan_description', pl.plan_description,
      'shoot_date', pl.shoot_date, 'reels_count', pl.reels_count, 'images_count', pl.images_count,
      'carousels_count', pl.carousels_count),
    'client', json_build_object('id', c.id, 'client_name', c.client_name),
    'manager', json_build_object('id', mgr.id, 'member_name', mgr.member_name),
    'shoot_incharge', json_build_object('id', si.id, 'member_name', si.member_name),
    'items', coalesce((
      select json_agg(json_build_object(
        'id', i.id, 'item_name', i.item_name, 'shoot_date', i.shoot_date,
        'context_description', i.context_description, 'content_pillar', i.content_pillar, 'script', i.script,
        'reference_link', i.reference_link, 'manager_approval', i.manager_approval, 'shoot_incharge_approval', i.shoot_incharge_approval,
        'client_approval', i.client_approval, 'shoot_completed', i.shoot_completed, 'shoot_notes', i.shoot_notes,
        'post_type', i.post_type, 'socials', i.socials, 'moved_to_post_id', i.moved_to_post_id) order by i.sort_order, i.created_at)
      from public.dc_production_plan_items i
      where i.production_plan_id = pl.id
    ), '[]'::json)
  )
  from public.dc_production_plans pl
  left join public.dc_clients c on c.id = pl.client_id
  left join public.dc_team_members mgr on mgr.id = pl.manager_id
  left join public.dc_team_members si on si.id = pl.shoot_incharge_id
  where pl.share_token = p_token
  limit 1;
$$;

-- New leads ask the rules in the new order
create or replace function public.dc_crm_pick_owner(p_source text, p_campaign text, p_city text, p_services text[])
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.dc_assignment_rules%rowtype;
  v_eligible uuid[];
  v_pick uuid;
begin
  for r in
    select * from public.dc_assignment_rules where active order by sort_order, created_at
  loop
    continue when jsonb_array_length(coalesce(r.conditions -> 'sources', '[]')) > 0
      and not (r.conditions -> 'sources') ? coalesce(p_source, '');
    continue when coalesce(r.conditions ->> 'campaign', '') <> ''
      and coalesce(p_campaign, '') not ilike '%' || (r.conditions ->> 'campaign') || '%';
    continue when jsonb_array_length(coalesce(r.conditions -> 'cities', '[]')) > 0
      and not exists (
        select 1 from jsonb_array_elements_text(r.conditions -> 'cities') c
        where lower(c) = lower(coalesce(p_city, ''))
      );
    continue when jsonb_array_length(coalesce(r.conditions -> 'services', '[]')) > 0
      and not exists (
        select 1 from jsonb_array_elements_text(r.conditions -> 'services') s
        where s = any(coalesce(p_services, '{}'))
      );

    if r.strategy = 'fixed' then
      return r.member_ids[1];
    end if;

    select array_agg(m order by ord) into v_eligible
    from unnest(r.member_ids) with ordinality as u(m, ord)
    join public.dc_team_members t on t.id = u.m and not t.on_leave;

    continue when coalesce(array_length(v_eligible, 1), 0) = 0;

    -- Lock the rule so two inserts never take the same turn.
    perform 1 from public.dc_assignment_rules where id = r.id for update;
    select rr_pointer into r.rr_pointer from public.dc_assignment_rules where id = r.id;
    v_pick := v_eligible[(r.rr_pointer % array_length(v_eligible, 1)) + 1];
    update public.dc_assignment_rules set rr_pointer = rr_pointer + 1 where id = r.id;
    return v_pick;
  end loop;

  return null;
end;
$$;

commit;
