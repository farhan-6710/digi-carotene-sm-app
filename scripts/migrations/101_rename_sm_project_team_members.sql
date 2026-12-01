-- Migration 101 — Rename project_team_members → sm_project_team_members.
-- Matches dev_project_team_members and other_project_team_members.
-- Renaming keeps all rows, foreign keys and RLS policies.

alter table if exists public.project_team_members
  rename to sm_project_team_members;

alter index if exists public.project_team_members_pkey
  rename to sm_project_team_members_pkey;

do $$
begin
  alter trigger set_project_team_members_updated_at
    on public.sm_project_team_members
    rename to set_sm_project_team_members_updated_at;
exception
  when undefined_object then null;
end $$;

do $$
begin
  alter policy "Authenticated users manage project team members"
    on public.sm_project_team_members
    rename to "Authenticated users manage sm project team members";
exception
  when undefined_object then null;
end $$;
