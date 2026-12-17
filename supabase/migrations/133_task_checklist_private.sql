-- Migration 133: checklist items are private to the person who added them.
-- Before (122): everyone who could see the task read its checklist, and clients read it on
-- client-visible tasks. Now each person sees, ticks, renames, reorders and deletes only their
-- own items. Adding still needs the same right as before (can_edit_task_checklist).
-- No data changes; rolling back means re-running the three policies from 122.

drop policy if exists "Team read task checklist" on public.task_checklist_items;
drop policy if exists "Portal users read accessible task checklist" on public.task_checklist_items;
drop policy if exists "Team write task checklist" on public.task_checklist_items;

create policy "Read own task checklist items" on public.task_checklist_items for select to authenticated
  using (
    created_by = (select public.current_team_member_id())
    and public.can_see_task(task_id)
  );

create policy "Add own task checklist items" on public.task_checklist_items for insert to authenticated
  with check (
    created_by = (select public.current_team_member_id())
    and public.can_edit_task_checklist(task_id)
  );

create policy "Change own task checklist items" on public.task_checklist_items for update to authenticated
  using (
    created_by = (select public.current_team_member_id())
    and public.can_see_task(task_id)
  )
  with check (created_by = (select public.current_team_member_id()));

create policy "Delete own task checklist items" on public.task_checklist_items for delete to authenticated
  using (
    created_by = (select public.current_team_member_id())
    and public.can_see_task(task_id)
  );
