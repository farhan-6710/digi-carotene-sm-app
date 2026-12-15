import type { TaskType } from "@/features/tasks-management/types/quickAdd";
import type { TASK_STATUSES } from "@/features/tasks-management/constants/taskStatuses";
import type { TaskSortId } from "@/features/tasks-management/constants/taskSort";
import type { TaskStatusFilterId } from "@/features/tasks-management/constants/taskStatusFilter";

export type TaskPriority = "low" | "medium" | "high";

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TaskMemberRef = {
  id: string;
  member_name: string;
};

export type TaskProjectRef = {
  id: string;
  project_name: string;
  manager_id: string;
  manager: TaskMemberRef | null;
  clients: { id: string; client_name: string } | null;
};

export type TaskClientRef = {
  id: string;
  client_name: string;
};

export type TaskAssigneeRef = {
  team_member_id: string | null;
  client_id: string | null;
  team_member: TaskMemberRef | null;
  client: TaskClientRef | null;
};

export type Task = {
  id: string;
  client_visible: boolean;
  type: TaskType;
  key: string;
  parent_id: string | null;
  /** SM project id when set; mutually exclusive with Dev/Other. */
  sm_project_id: string | null;
  /** Dev project id when set; mutually exclusive with SM/Other. */
  dev_project_id: string | null;
  /** Other project id when set; mutually exclusive with SM/Dev. */
  other_project_id: string | null;
  client_id: string | null;
  dependency_client_id: string | null;
  title: string;
  description: string | null;
  created_by_team_member_id: string;
  assigned_to_team_member_id: string | null;
  priority: TaskPriority;
  eta_date: string;
  eta_time: string;
  status: TaskStatus;
  reviewer_id: string | null;
  blocked_reason: string | null;
  waiting_note: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  /** Resolved SM, Dev, or Other project for display. */
  projects: TaskProjectRef | null;
  client: TaskClientRef | null;
  dependency_client: TaskClientRef | null;
  created_by: TaskMemberRef | null;
  assigned_to: TaskMemberRef | null;
  followers: TaskMemberRef[];
  assignees: TaskAssigneeRef[];
};

export type TaskMessage = {
  id: string;
  task_id: string;
  author_team_member_id: string | null;
  author_client_id: string | null;
  body: string;
  mentioned_team_member_ids: string[];
  mentioned_client_ids: string[];
  created_at: string;
  parent_comment_id: string | null; // set on a reply (one level)
  edited_at: string | null;
  deleted_at: string | null; // soft delete: never shown
  author: TaskMemberRef | null;
  author_client: TaskClientRef | null;
};

export type Subtask = {
  id: string;
  parent_task_id: string;
  title: string;
  description: string;
  created_by_team_member_id: string | null;
  created_by_client_id: string | null;
  assigned_to_team_member_id: string | null;
  assigned_to_client_id: string | null;
  priority: TaskPriority;
  eta_date: string;
  eta_time: string;
  status: TaskStatus;
  reviewer_id: string | null;
  blocked_reason: string | null;
  waiting_note: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  created_by: TaskMemberRef | null;
  created_by_client: TaskClientRef | null;
  assigned_to: TaskMemberRef | null;
  assigned_to_client: TaskClientRef | null;
  assignees: TaskAssigneeRef[];
};

/** Status, search and sort shared by every task list. */
export type TaskListView = {
  statusFilter: TaskStatusFilterId;
  searchQuery: string;
  sort: TaskSortId;
};
