import { CORE_TABLES } from "@/services/db/coreTables";

/**
 * SM, dev and other projects share one seat model: a projects table plus a
 * `<kind>_project_team_members` table (project_id, member_id, started_at, ended_at).
 */
export type ProjectTables = {
  projects: string;
  seats: string;
  seatSelect: string;
  /** Used in "<label> not found." errors. */
  label: string;
};

export const SM_PROJECT_TABLES: ProjectTables = {
  projects: CORE_TABLES.PROJECTS.TABLE,
  seats: CORE_TABLES.SM_PROJECT_TEAM_MEMBERS.TABLE,
  seatSelect: CORE_TABLES.SM_PROJECT_TEAM_MEMBERS.SELECT,
  label: "Project",
};

export const DEV_PROJECT_TABLES: ProjectTables = {
  projects: CORE_TABLES.DEV_PROJECTS.TABLE,
  seats: CORE_TABLES.DEV_PROJECT_TEAM_MEMBERS.TABLE,
  seatSelect: CORE_TABLES.DEV_PROJECT_TEAM_MEMBERS.SELECT,
  label: "Development project",
};

export const OTHER_PROJECT_TABLES: ProjectTables = {
  projects: CORE_TABLES.OTHER_PROJECTS.TABLE,
  seats: CORE_TABLES.OTHER_PROJECT_TEAM_MEMBERS.TABLE,
  seatSelect: CORE_TABLES.OTHER_PROJECT_TEAM_MEMBERS.SELECT,
  label: "Other project",
};
