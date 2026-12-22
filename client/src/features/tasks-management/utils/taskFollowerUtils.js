import {
  encodeTaskAssignee,
  parseTaskAssignee,
} from "@/features/tasks-management/utils/taskAssigneeUtils";

export function followerKeysFromTask(task) {
  return task.followers.map((member) => encodeTaskAssignee("team", member.id));
}

/** Followers are teammates only; any other key is ignored. */
export function parseFollowerKeys(keys) {
  const ids = keys.map(parseTaskAssignee).flatMap((parsed) => (parsed?.kind === "team" ? [parsed.id] : []));
  return [...new Set(ids)];
}
