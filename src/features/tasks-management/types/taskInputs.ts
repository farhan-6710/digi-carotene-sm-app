import type { TaskType } from "@/features/tasks-management/types/quickAdd";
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
  clientVisible?: boolean;
  type?: TaskType;
};

export type UpdateTaskInput = {
  /** Refuses the update if the record changed since this version. */
  version?: number;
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
  clientVisible?: boolean;
  type?: TaskType;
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
  /** Refuses the update if the record changed since this version. */
  version?: number;
  title?: string;
  description?: string;
  assigneeTeamMemberIds?: string[];
  assigneeClientIds?: string[];
  priority?: TaskPriority;
  etaDate?: string;
  etaTime?: string;
  status?: TaskStatus;
};
