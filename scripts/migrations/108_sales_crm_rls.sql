-- Migration 108 — Sales CRM row-level security (spec E7-S1 permission matrix).
--   Admin / Sales Manager: every lead.  Sales Executive: own + unassigned (view),
--   own (edit).  Other roles and client-portal users: no CRM access.
--   Soft-deleted leads are visible to admins only (restore within 30 days).
-- Also closes the open `clients` policy: team manages, portal users read their own row.

create or replace function public.crm_can_view_lead(p_lead_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.leads l
    where l.id = p_lead_id
      and (
        public.is_crm_admin()
        or (l.deleted_at is null and public.is_crm_manager())
        or (
          l.deleted_at is null and public.is_crm_user()
          and (l.owner_id = public.current_team_member_id() or l.owner_id is null)
        )
      )
  );
$$;

create or replace function public.crm_can_edit_lead(p_lead_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.leads l
    where l.id = p_lead_id
      and l.deleted_at is null
      and (
        public.is_crm_manager()
        or (public.is_crm_user() and l.owner_id = public.current_team_member_id())
      )
  );
$$;

grant execute on function public.crm_can_view_lead(uuid) to authenticated;
grant execute on function public.crm_can_edit_lead(uuid) to authenticated;

-- leads
drop policy if exists "Authenticated users manage leads" on public.leads;
drop policy if exists "CRM read leads" on public.leads;
drop policy if exists "CRM insert leads" on public.leads;
drop policy if exists "CRM update leads" on public.leads;
drop policy if exists "CRM admins hard delete leads" on public.leads;

create policy "CRM read leads"
  on public.leads for select to authenticated
  using (
    public.is_crm_admin()
    or (deleted_at is null and public.is_crm_manager())
    or (
      deleted_at is null and public.is_crm_user()
      and (owner_id = public.current_team_member_id() or owner_id is null)
    )
  );

create policy "CRM insert leads"
  on public.leads for insert to authenticated
  with check (
    public.is_crm_manager()
    or (public.is_crm_user() and owner_id = public.current_team_member_id())
  );

create policy "CRM update leads"
  on public.leads for update to authenticated
  using (
    public.is_crm_admin()
    or (deleted_at is null and public.is_crm_manager())
    or (deleted_at is null and public.is_crm_user() and owner_id = public.current_team_member_id())
  )
  with check (
    public.is_crm_manager()
    or (public.is_crm_user() and owner_id = public.current_team_member_id())
  );

create policy "CRM admins hard delete leads"
  on public.leads for delete to authenticated
  using (public.is_crm_admin());

-- Child tables: read when the lead is visible, write when the lead is editable.
do $$
declare
  t text;
begin
  foreach t in array array['lead_attachments', 'lead_tasks', 'lead_meetings', 'lead_calls', 'lead_follow_ups']
  loop
    execute format('drop policy if exists %I on public.%I', 'Authenticated users manage ' || replace(t, '_', ' '), t);
    execute format('drop policy if exists %I on public.%I', 'CRM read ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'CRM write ' || t, t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (public.crm_can_view_lead(lead_id))',
      'CRM read ' || t, t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.crm_can_edit_lead(lead_id)) with check (public.crm_can_edit_lead(lead_id))',
      'CRM write ' || t, t);
  end loop;
end $$;

-- Older policy names that did not follow the pattern above.
drop policy if exists "Authenticated users manage lead follow ups" on public.lead_follow_ups;

-- Notes: anyone who can edit the lead adds notes; only the author or an admin edits/deletes.
drop policy if exists "Authenticated users manage lead notes" on public.lead_notes;
drop policy if exists "CRM read lead notes" on public.lead_notes;
drop policy if exists "CRM add lead notes" on public.lead_notes;
drop policy if exists "CRM edit own lead notes" on public.lead_notes;
drop policy if exists "CRM delete own lead notes" on public.lead_notes;

create policy "CRM read lead notes"
  on public.lead_notes for select to authenticated
  using (public.crm_can_view_lead(lead_id));
create policy "CRM add lead notes"
  on public.lead_notes for insert to authenticated
  with check (public.crm_can_edit_lead(lead_id));
create policy "CRM edit own lead notes"
  on public.lead_notes for update to authenticated
  using (public.crm_can_view_lead(lead_id) and (author_id = public.current_team_member_id() or public.is_crm_admin()))
  with check (public.crm_can_view_lead(lead_id));
create policy "CRM delete own lead notes"
  on public.lead_notes for delete to authenticated
  using (public.crm_can_view_lead(lead_id) and (author_id = public.current_team_member_id() or public.is_crm_admin()));

-- Stage history: read-only from the app (rows come from triggers / RPCs).
alter table public.lead_stage_history enable row level security;
drop policy if exists "CRM read stage history" on public.lead_stage_history;
create policy "CRM read stage history"
  on public.lead_stage_history for select to authenticated
  using (public.crm_can_view_lead(lead_id));

-- Audit log: admins see everything; lead history follows lead access.
-- The app only inserts import/export/bulk rows for itself.
alter table public.audit_log enable row level security;
drop policy if exists "CRM read audit log" on public.audit_log;
drop policy if exists "CRM insert own audit rows" on public.audit_log;
create policy "CRM read audit log"
  on public.audit_log for select to authenticated
  using (
    public.is_crm_admin()
    or (entity_type = 'lead' and public.crm_can_view_lead(entity_id))
    or (entity_type = 'client' and public.current_team_role() in ('manager', 'sales_manager'))
  );
create policy "CRM insert own audit rows"
  on public.audit_log for insert to authenticated
  with check (
    public.is_crm_user()
    and actor_id = public.current_team_member_id()
    and entity_type in ('lead_import', 'lead_export', 'lead_bulk')
  );

-- Settings: team reads (forms need picklists), admins write.
alter table public.crm_picklists enable row level security;
drop policy if exists "Team read crm picklists" on public.crm_picklists;
drop policy if exists "Admins manage crm picklists" on public.crm_picklists;
create policy "Team read crm picklists"
  on public.crm_picklists for select to authenticated
  using (public.is_team_profile());
create policy "Admins manage crm picklists"
  on public.crm_picklists for all to authenticated
  using (public.is_crm_admin()) with check (public.is_crm_admin());

alter table public.crm_settings enable row level security;
drop policy if exists "Team read crm settings" on public.crm_settings;
drop policy if exists "Admins update crm settings" on public.crm_settings;
create policy "Team read crm settings"
  on public.crm_settings for select to authenticated
  using (public.is_team_profile());
create policy "Admins update crm settings"
  on public.crm_settings for update to authenticated
  using (public.is_crm_admin()) with check (public.is_crm_admin());

alter table public.assignment_rules enable row level security;
drop policy if exists "CRM managers read assignment rules" on public.assignment_rules;
drop policy if exists "Admins manage assignment rules" on public.assignment_rules;
create policy "CRM managers read assignment rules"
  on public.assignment_rules for select to authenticated
  using (public.is_crm_manager());
create policy "Admins manage assignment rules"
  on public.assignment_rules for all to authenticated
  using (public.is_crm_admin()) with check (public.is_crm_admin());

alter table public.crm_saved_views enable row level security;
drop policy if exists "Users manage own saved views" on public.crm_saved_views;
create policy "Users manage own saved views"
  on public.crm_saved_views for all to authenticated
  using (team_member_id = public.current_team_member_id())
  with check (team_member_id = public.current_team_member_id());

alter table public.crm_user_preferences enable row level security;
drop policy if exists "Users manage own crm preferences" on public.crm_user_preferences;
create policy "Users manage own crm preferences"
  on public.crm_user_preferences for all to authenticated
  using (team_member_id = public.current_team_member_id())
  with check (team_member_id = public.current_team_member_id());

-- Migration review + backups: admins only (no policy = no access for others).
alter table public.crm_migration_review enable row level security;
drop policy if exists "Admins read migration review" on public.crm_migration_review;
create policy "Admins read migration review"
  on public.crm_migration_review for select to authenticated
  using (public.is_crm_admin());
alter table public.crm_backup_leads enable row level security;
alter table public.crm_backup_lead_notes enable row level security;
alter table public.crm_backup_lead_follow_ups enable row level security;
alter table public.crm_backup_lead_tasks enable row level security;
alter table public.crm_backup_lead_meetings enable row level security;
alter table public.crm_backup_lead_calls enable row level security;

-- clients: was open to every signed-in user.
drop policy if exists "Authenticated users manage clients" on public.clients;
drop policy if exists "Team manage clients" on public.clients;
drop policy if exists "Portal users read own client" on public.clients;
create policy "Team manage clients"
  on public.clients for all to authenticated
  using (public.is_team_profile()) with check (public.is_team_profile());
create policy "Portal users read own client"
  on public.clients for select to authenticated
  using (id = public.current_profile_client_id());
