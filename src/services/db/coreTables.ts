import { APPROVAL_SELECT, PLAN_ASSIGNMENT_SELECT, POST_SELECT, PRODUCTION_PLAN_ITEM_SELECT, PRODUCTION_PLAN_SELECT } from "@/services/db/contentSelects";
import { PROJECT_MESSAGE_SELECT, SUBTASK_SELECT, TASK_MESSAGE_SELECT } from "@/services/db/messageSelects";
import { ASSIGNMENT_SELECT, DEV_ASSIGNMENT_SELECT, DEV_PROJECT_SELECT, OTHER_ASSIGNMENT_SELECT, OTHER_PROJECT_SELECT, PROJECT_SELECT } from "@/services/db/projectSelects";
import { TASK_SELECT } from "@/services/db/taskSelects";

/** Team, clients, projects, posts, plans, tasks, chat, todos. */
export const CORE_TABLES = {
  PROFILES: {
    TABLE: "profiles",
    SELECT: "id, role, client_id, team_member_id",
  },
  TEAM_MEMBERS: {
    TABLE: "team_members",
    SELECT: "*",
  },
  CLIENTS: {
    TABLE: "clients",
    SELECT:
      "*, account_owner:team_members!account_owner_id ( id, member_name ), source_lead:leads!source_lead_id ( id, name )",
  },
  PROJECTS: {
    TABLE: "sm_projects",
    SELECT: PROJECT_SELECT,
  },
  DEV_PROJECTS: {
    TABLE: "dev_projects",
    SELECT: DEV_PROJECT_SELECT,
  },
  OTHER_PROJECTS: {
    TABLE: "other_projects",
    SELECT: OTHER_PROJECT_SELECT,
  },
  SM_PROJECT_TEAM_MEMBERS: {
    TABLE: "sm_project_team_members",
    SELECT: ASSIGNMENT_SELECT,
  },
  DEV_PROJECT_TEAM_MEMBERS: {
    TABLE: "dev_project_team_members",
    SELECT: DEV_ASSIGNMENT_SELECT,
  },
  OTHER_PROJECT_TEAM_MEMBERS: {
    TABLE: "other_project_team_members",
    SELECT: OTHER_ASSIGNMENT_SELECT,
  },
  POSTS: {
    TABLE: "posts",
    SELECT: POST_SELECT,
  },
  POST_APPROVAL_REQUESTS: {
    TABLE: "post_approval_requests",
    SELECT: APPROVAL_SELECT,
  },
  NOTIFICATIONS: {
    TABLE: "notifications",
    SELECT:
      "id, recipient_team_member_id, notification_type, title, message, status, related_id, created_at, read_at",
  },
  PRODUCTION_PLANS: {
    TABLE: "production_plans",
    SELECT: PRODUCTION_PLAN_SELECT,
  },
  PRODUCTION_PLAN_ITEMS: {
    TABLE: "production_plan_items",
    SELECT: PRODUCTION_PLAN_ITEM_SELECT,
  },
  PRODUCTION_PLAN_TEAM_MEMBERS: {
    TABLE: "production_plan_team_members",
    SELECT: PLAN_ASSIGNMENT_SELECT,
  },
  SHOOT_BOOKINGS: {
    TABLE: "shoot_bookings",
    SELECT:
      "id, client_id, production_plan_id, shoot_date, start_time, end_time, notes, status, created_at, clients ( client_name ), production_plans ( plan_name )",
  },
  TASKS: {
    TABLE: "tasks",
    SELECT: TASK_SELECT,
  },
  TASK_SAVED_VIEWS: {
    TABLE: "task_saved_views",
    SELECT: "id, name, query, shared, team_member_id",
  },
  TASK_CHECKLIST: { TABLE: "task_checklist_items", SELECT: "id, task_id, title, is_done, sort_order, done_at, created_at" },
  TASK_SEARCH: {
    TASK: "id, key, title, status",
    PERSON: "id, member_name",
    PROJECT: "id, project_name",
  },
  TASK_ACTIVITY: {
    TABLE: "task_activity",
    SELECT: "id, action, field, old_value, new_value, created_at, actor:team_members!actor_id ( member_name )",
  },
  TASK_FOLLOWERS: {
    TABLE: "task_followers",
    SELECT: "task_id, team_member_id, created_at",
  },
  TASK_ASSIGNEES: {
    TABLE: "task_assignees",
    SELECT: "id, task_id, team_member_id, client_id, created_at",
  },
  TASK_MESSAGES: {
    TABLE: "task_messages",
    SELECT: TASK_MESSAGE_SELECT,
  },
  PROJECT_MESSAGES: {
    TABLE: "project_messages",
    SELECT: PROJECT_MESSAGE_SELECT,
  },
  SUBTASKS: {
    TABLE: "tasks",
    SELECT: SUBTASK_SELECT,
  },
  TEAM_TODOS: {
    TABLE: "team_todos",
    SELECT:
      "id, team_member_id, title, description, eta_date, eta_time, status, created_at, updated_at",
  },
} as const;
