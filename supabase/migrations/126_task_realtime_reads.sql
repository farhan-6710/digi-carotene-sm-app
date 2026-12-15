-- Migration 126: task realtime and unread comment counts (docs/product/task-management.md, Phase 9b).
-- Additive only. Realtime respects RLS, so a subscriber only receives rows its "Team read" policies allow.

-- (a) Send changes of tasks and task_comments to Supabase Realtime (skip when already added).
do $$
declare
  v_table text;
begin
  foreach v_table in array array['tasks', 'task_comments'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = v_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_table);
    end if;
  end loop;
end $$;

-- (b) When each team member last looked at a task's comments.
create table public.task_comment_reads (
  task_id uuid not null references public.tasks (id) on delete cascade,
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (task_id, team_member_id)
);

alter table public.task_comment_reads enable row level security;
create policy "Team manage own comment reads"
  on public.task_comment_reads for all to authenticated
  using (public.is_team_profile() and team_member_id = public.current_team_member_id())
  with check (public.is_team_profile() and team_member_id = public.current_team_member_id());

-- (c) Unread comments per task for the signed-in member: comments by others after last_read_at.
-- Runs as the caller, so task_comments RLS still decides which comments are visible.
create or replace function public.task_unread_counts(p_task_ids uuid[])
returns table (task_id uuid, unread bigint)
language sql stable set search_path = public as $$
  select c.task_id, count(*)
  from public.task_comments c
  left join public.task_comment_reads r
    on r.task_id = c.task_id and r.team_member_id = public.current_team_member_id()
  where c.task_id = any (p_task_ids)
    and c.deleted_at is null
    and c.author_team_member_id is distinct from public.current_team_member_id()
    and (r.last_read_at is null or c.created_at > r.last_read_at)
  group by c.task_id
$$;

grant execute on function public.task_unread_counts(uuid[]) to authenticated;
