const TEAM_PREFIX = "team:";
const CLIENT_PREFIX = "client:";

// A person in a picker is one text: "team:<id>" or "client:<id>"
export function encodeTaskAssignee(kind, id) {
  return `${kind === "team" ? TEAM_PREFIX : CLIENT_PREFIX}${id}`;
}

export function parseTaskAssignee(value) {
  if (value.startsWith(TEAM_PREFIX)) {
    const id = value.slice(TEAM_PREFIX.length);
    return id ? { kind: "team", id } : null;
  }
  if (value.startsWith(CLIENT_PREFIX)) {
    const id = value.slice(CLIENT_PREFIX.length);
    return id ? { kind: "client", id } : null;
  }
  return null;
}

// Assignee keys from the assignees of a task
export const assigneeKeysFrom = (assignees) => assignees.map((row) => encodeTaskAssignee("team", row.team_member_id));

// "Anna, Ravi" from the assignees of a task. empty: the text when there are none
export function formatAssigneeLabel(assignees, { empty = "—" } = {}) {
  return assignees.map((row) => row.team_member.member_name).join(", ") || empty;
}

export function followerKeysFromTask(task) {
  return task.followers.map((member) => encodeTaskAssignee("team", member.id));
}

// The ids of the picked teammates, without doubles. Any other key is ignored
export function parseTeamMemberKeys(keys) {
  const ids = keys.map(parseTaskAssignee).flatMap((parsed) => (parsed?.kind === "team" ? [parsed.id] : []));
  return [...new Set(ids)];
}
