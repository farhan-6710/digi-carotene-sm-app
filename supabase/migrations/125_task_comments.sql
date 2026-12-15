-- Migration 125: task comments (docs/product/task-management.md, Phase 9a).
-- task_messages becomes task_comments, with one level of replies, an "edited" marker and soft delete.
-- RLS needs no change: 118 already lets an author or a task manager update a comment (edit, soft delete),
-- and clients may update their own (069). Policies, indexes and foreign keys follow the rename.

alter table public.task_messages rename to task_comments;

alter table public.task_comments
  add column if not exists parent_comment_id uuid references public.task_comments(id) on delete cascade,
  add column if not exists edited_at timestamptz,
  add column if not exists deleted_at timestamptz;

create index if not exists task_comments_parent_comment_id_idx on public.task_comments (parent_comment_id);

alter policy "Team read task messages" on public.task_comments rename to "Team read task comments";
alter policy "Team post task messages" on public.task_comments rename to "Team post task comments";
alter policy "Team update task messages" on public.task_comments rename to "Team update task comments";
alter policy "Team delete task messages" on public.task_comments rename to "Team delete task comments";

alter index if exists task_messages_mentioned_team_member_ids_gin rename to task_comments_mentioned_team_member_ids_gin;
alter index if exists task_messages_mentioned_client_ids_gin rename to task_comments_mentioned_client_ids_gin;
alter index if exists task_messages_author_team_member_id_idx rename to task_comments_author_team_member_id_idx;
alter index if exists task_messages_author_client_id_idx rename to task_comments_author_client_id_idx;

-- task_transition (117, 124) inserts the "request changes" note as a comment: point it at the new name.
do $$
declare
  v_def text := pg_get_functiondef('public.task_transition(uuid, text, text, uuid, text)'::regprocedure);
begin
  execute replace(v_def, 'public.task_messages', 'public.task_comments');
end $$;

-- DEPLOY SAFETY: the live app still queries task_messages until the new code is deployed.
-- This simple updatable view keeps it working in between. Remove it in a later cleanup migration.
create view public.task_messages with (security_invoker = true) as
  select * from public.task_comments;
grant select, insert, update, delete on public.task_messages to authenticated;
