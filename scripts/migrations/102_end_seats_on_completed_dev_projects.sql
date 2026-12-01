-- Migration 102 — End team seats on dev projects that are already completed.
-- A completed project has no ongoing work, so it should not show on team
-- member pages. The app now does this when a dev project is saved as
-- completed; this fixes rows saved before that change. History is kept
-- (ended_at is set, rows are not deleted).

update public.dev_project_team_members dt
set ended_at = now()
from public.dev_projects p
where p.id = dt.project_id
  and p.status = 'completed'
  and dt.ended_at is null;
