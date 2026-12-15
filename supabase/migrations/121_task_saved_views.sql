-- Migration 121: saved views for the All tasks page (docs/product/task-management.md, Phase 6d).
-- A view is the page's URL query string. Private by default; the owner can share it with the team.

create table public.task_saved_views (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  query text not null default '',
  shared boolean not null default false,
  created_at timestamptz not null default now()
);

create index task_saved_views_member_idx on public.task_saved_views (team_member_id);

alter table public.task_saved_views enable row level security;

create policy "Team read own and shared task views" on public.task_saved_views for select to authenticated
  using (
    public.current_team_member_id() is not null
    and (team_member_id = public.current_team_member_id() or shared)
  );

create policy "Team create own task views" on public.task_saved_views for insert to authenticated
  with check (team_member_id = public.current_team_member_id());

create policy "Owner or manager delete task views" on public.task_saved_views for delete to authenticated
  using (
    public.current_team_member_id() is not null
    and (team_member_id = public.current_team_member_id() or public.is_task_manager())
  );
