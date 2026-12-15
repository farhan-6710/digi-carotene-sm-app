-- Migration 127: task attachments (docs/product/task-management.md, Phase 9c, decision D15).
-- Private Storage bucket "task-attachments" (50 MB per file) and a table with one row per file.
-- Files live at {task_id}/{uuid}-{file name}; whoever can see the task can read and add files.
-- Clients with access to the task can read (not add). Delete is a soft delete. Additive only.

insert into storage.buckets (id, name, public, file_size_limit)
values ('task-attachments', 'task-attachments', false, 52428800)
on conflict (id) do nothing;

-- The task id in the first path segment, or null when the path does not start with a uuid.
create or replace function public.task_file_task_id(p_name text)
returns uuid language plpgsql immutable as $$
begin
  return split_part(p_name, '/', 1)::uuid;
exception when others then
  return null;
end;
$$;

create policy "Team read task files" on storage.objects for select to authenticated
  using (bucket_id = 'task-attachments' and public.can_see_task(public.task_file_task_id(name)));

create policy "Portal users read task files" on storage.objects for select to authenticated
  using (bucket_id = 'task-attachments' and public.client_can_access_task(public.task_file_task_id(name)));

create policy "Team add task files" on storage.objects for insert to authenticated
  with check (bucket_id = 'task-attachments' and public.can_see_task(public.task_file_task_id(name)));

create table public.task_attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  comment_id uuid references public.task_comments (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text,
  size_bytes bigint not null check (size_bytes >= 0),
  uploaded_by uuid references public.team_members (id) on delete set null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index task_attachments_task_idx on public.task_attachments (task_id, created_at);
create index task_attachments_comment_idx on public.task_attachments (comment_id);

alter table public.task_attachments enable row level security;

create policy "Team read task attachments" on public.task_attachments for select to authenticated
  using (public.can_see_task(task_id));

create policy "Portal users read task attachments" on public.task_attachments for select to authenticated
  using (deleted_at is null and public.client_can_access_task(task_id));

create policy "Team add task attachments" on public.task_attachments for insert to authenticated
  with check (uploaded_by = public.current_team_member_id() and public.can_see_task(task_id));

-- Soft delete (sets deleted_at): the uploader, or manager level.
create policy "Team delete task attachments" on public.task_attachments for update to authenticated
  using (uploaded_by = public.current_team_member_id() or public.is_task_manager())
  with check (public.current_team_member_id() is not null);
