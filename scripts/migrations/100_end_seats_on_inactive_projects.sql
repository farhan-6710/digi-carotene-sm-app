-- Migration 100 — End team seats on projects that are already inactive.
-- Deactivating a project used to leave its team assignments active, so they
-- kept showing on team member pages. The app now ends them when a project is
-- saved as inactive; this fixes the rows saved before that change.
-- Reactivating a project does not bring the seats back. Re-assign people.

update public.project_team_members pt
set ended_at = now()
from public.sm_projects p
where p.id = pt.project_id
  and p.is_active = false
  and pt.ended_at is null;

update public.dev_project_team_members dt
set ended_at = now()
from public.dev_projects p
where p.id = dt.project_id
  and p.status = 'inactive'
  and dt.ended_at is null;

update public.other_project_team_members ot
set ended_at = now()
from public.other_projects p
where p.id = ot.project_id
  and p.is_active = false
  and ot.ended_at is null;
