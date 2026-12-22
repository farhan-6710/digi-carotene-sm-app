import { SUBTASK_SELECT } from "@/services/db/messageSelects";
import { TASK_SELECT } from "@/services/db/taskSelects";

/** Team, clients, projects, tasks. */
export const CORE_TABLES = {
  TEAM_MEMBERS: {
    TABLE: "team_members",
  },
  CLIENTS: {
    TABLE: "clients",
  },
  PROJECTS: {
    TABLE: "sm_projects",
  },
  DEV_PROJECTS: {
    TABLE: "dev_projects",
  },
  OTHER_PROJECTS: {
    TABLE: "other_projects",
  },
  TASKS: {
    TABLE: "tasks",
    SELECT: TASK_SELECT,
  },
  TASK_CHECKLIST: { TABLE: "task_checklist_items", SELECT: "id, task_id, title, is_done, sort_order, done_at, created_at" },
  TASK_SEARCH: {
    TASK: "id, key, title, status",
  },
  TASK_ACTIVITY: {
    TABLE: "task_activity",
    SELECT: "id, action, field, old_value, new_value, created_at, actor:team_members!actor_id ( member_name )",
  },
  SUBTASKS: {
    TABLE: "tasks",
    SELECT: SUBTASK_SELECT,
  },
};
