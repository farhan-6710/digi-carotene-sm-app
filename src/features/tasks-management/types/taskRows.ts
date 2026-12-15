import type { TaskType } from "@/features/tasks-management/types/quickAdd";
import type {
  Subtask,
  Task,
  TaskClientRef,
  TaskMemberRef,
} from "@/features/tasks-management/types/types";

/** Supabase embeds a relation as an object or a one-item array. */
export type Rel<T> = T | T[] | null | undefined;

type TaskFollowerRow = {
  team_member_id: string;
  team_members: Rel<TaskMemberRef>;
};

/** Shared by task_assignees and subtask_assignees. */
export type TaskAssigneeRow = {
  team_member_id: string | null;
  client_id: string | null;
  team_members: Rel<TaskMemberRef>;
  clients: Rel<TaskClientRef>;
};

export type NestedProject = {
  id: string;
  project_name: string;
  manager_id: string;
  manager: Rel<TaskMemberRef>;
  clients: Rel<{ id: string; client_name: string }>;
};

export type TaskRow = {
  id: string;
  client_visible: boolean;
  type: TaskType;
  key: string;
  parent_id: string | null;
  sm_project_id: string | null;
  dev_project_id: string | null;
  other_project_id: string | null;
  client_id: string | null;
  dependency_client_id: string | null;
  title: string;
  description: string | null;
  created_by_team_member_id: string;
  assigned_to_team_member_id: string | null;
  priority: Task["priority"];
  due_at: string;
  status: Task["status"];
  reviewer_id: string | null;
  blocked_reason: string | null;
  waiting_note: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  projects: Rel<NestedProject>;
  dev_projects: Rel<NestedProject>;
  other_projects: Rel<NestedProject>;
  client: Rel<TaskClientRef>;
  dependency_client: Rel<TaskClientRef>;
  created_by: Rel<TaskMemberRef>;
  assigned_to: Rel<TaskMemberRef>;
  task_followers: TaskFollowerRow[] | null;
  task_assignees: TaskAssigneeRow[] | null;
};

export type SubtaskRow = {
  id: string;
  parent_id: string;
  title: string;
  description: string | null;
  created_by_team_member_id: string;
  assigned_to_team_member_id: string | null;
  priority: Subtask["priority"];
  due_at: string;
  status: Subtask["status"];
  reviewer_id: string | null;
  blocked_reason: string | null;
  waiting_note: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  created_by: Rel<TaskMemberRef>;
  assigned_to: Rel<TaskMemberRef>;
  task_assignees: TaskAssigneeRow[] | null;
};
