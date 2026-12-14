import {
  encodeTaskAssignee,
  parseTaskAssignee,
} from "@/features/tasks-management/utils/taskAssigneeUtils";
import type { Task } from "@/features/tasks-management/types/types";

export function followerKeysFromTask(task: Task): string[] {
  return task.followers.map((member) => encodeTaskAssignee("team", member.id));
}

/** Followers are teammates only; any other key is ignored. */
export function parseFollowerKeys(keys: string[]): string[] {
  const ids = keys.map(parseTaskAssignee).flatMap((parsed) => (parsed?.kind === "team" ? [parsed.id] : []));
  return [...new Set(ids)];
}
