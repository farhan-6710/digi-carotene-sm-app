import type { TaskPriority, TaskStatus } from "@/features/tasks-management/types/types";

export type CreateTaskInput = {
  /** SM project id (XOR with Dev/Other). */
  smProjectId?: string | null;
  /** Dev project id (XOR with SM/Other). */
  devProjectId?: string | null;
  /** Other project id (XOR with SM/Dev). */
  otherProjectId?: string | null;
  title: string;
  description?: string | null;
  assigneeTeamMemberIds?: string[];
  assigneeClientIds?: string[];
  priority: TaskPriority;
  etaDate: string;
  etaTime: string;
  followerIds?: string[];
};

export type UpdateTaskInput = {
  smProjectId?: string | null;
  devProjectId?: string | null;
  otherProjectId?: string | null;
  title?: string;
  description?: string | null;
  assigneeTeamMemberIds?: string[];
  assigneeClientIds?: string[];
  priority?: TaskPriority;
  etaDate?: string;
  etaTime?: string;
  status?: TaskStatus;
  followerIds?: string[];
};

export type CreateSubtaskInput = {
  parentTaskId: string;
  title: string;
  description: string;
  assigneeTeamMemberIds?: string[];
  assigneeClientIds?: string[];
  priority: TaskPriority;
  etaDate: string;
  etaTime: string;
};

export type UpdateSubtaskInput = {
  title?: string;
  description?: string;
  assigneeTeamMemberIds?: string[];
  assigneeClientIds?: string[];
  priority?: TaskPriority;
  etaDate?: string;
  etaTime?: string;
  status?: TaskStatus;
};
