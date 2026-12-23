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

// The ids of the picked people, without doubles
export function parseAssigneeKeys(keys) {
  const teamMemberIds = [];
  const clientIds = [];

  for (const key of keys) {
    const parsed = parseTaskAssignee(key);
    if (!parsed) continue;
    if (parsed.kind === "team") {
      teamMemberIds.push(parsed.id);
    } else {
      clientIds.push(parsed.id);
    }
  }

  return {
    teamMemberIds: [...new Set(teamMemberIds)],
    clientIds: [...new Set(clientIds)],
  };
}

// Assignee keys from link rows, or from the legacy single-assignee columns
export function assigneeKeysFrom(assignees, legacyTeamMemberId, legacyClientId) {
  if (assignees.length > 0) {
    return assignees.map((row) =>
      row.team_member_id
        ? encodeTaskAssignee("team", row.team_member_id)
        : encodeTaskAssignee("client", row.client_id),
    );
  }

  // Fallback while rows still only live on legacy columns.
  const keys = [];
  if (legacyTeamMemberId) keys.push(encodeTaskAssignee("team", legacyTeamMemberId));
  if (legacyClientId) keys.push(encodeTaskAssignee("client", legacyClientId));
  return keys;
}

// "Anna, Acme" from assignee rows; falls back to the legacy member, then client. `clientSuffix` marks clients, e.g. "
// (client)" on detail pages
export function formatAssigneeLabel(
  assignees,
  legacy,
  { clientSuffix = "", empty = "—" } = {},
) {
  const names = [
    ...assignees.flatMap((row) => (row.team_member ? [row.team_member.member_name] : [])),
    ...assignees.flatMap((row) => (row.client ? [`${row.client.client_name}${clientSuffix}`] : [])),
  ];
  if (names.length > 0) return names.join(", ");
  if (legacy.member) return legacy.member.member_name;
  if (legacy.client) return `${legacy.client.client_name}${clientSuffix}`;
  return empty;
}

export function followerKeysFromTask(task) {
  return task.followers.map((member) => encodeTaskAssignee("team", member.id));
}

// Followers are teammates only; any other key is ignored
export function parseFollowerKeys(keys) {
  const ids = keys.map(parseTaskAssignee).flatMap((parsed) => (parsed?.kind === "team" ? [parsed.id] : []));
  return [...new Set(ids)];
}
