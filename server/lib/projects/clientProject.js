import { pick } from "../pick";

// What the client portal shows of a project. Each kind has only some of these
const PORTAL_FIELDS = [
  "id", "project_name", "client_id", "description", "socials", "repo_url", "staging_url", "production_url",
  "start_date", "eta_date", "status", "is_active", "created_at", "team_members", "team_member_ids",
];

// A project as a client gets it. Everything else stays with the team
export const toClientProject = (project) => pick(project, PORTAL_FIELDS);
