import {
  encodeTaskAssignee,
  parseTaskAssignee,
} from "@/features/tasks-management/utils/taskAssigneeUtils";
import type {
  TaskAssigneeRef,
  TaskClientRef,
  TaskMemberRef,
} from "@/features/tasks-management/types/types";

export function parseAssigneeKeys(keys: string[]): {
  teamMemberIds: string[];
  clientIds: string[];
} {
  const teamMemberIds: string[] = [];
  const clientIds: string[] = [];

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

/** Assignee keys from link rows, or from the legacy single-assignee columns. */
export function assigneeKeysFrom(
  assignees: TaskAssigneeRef[],
  legacyTeamMemberId: string | null,
  legacyClientId: string | null,
): string[] {
  if (assignees.length > 0) {
    return assignees.map((row) =>
      row.team_member_id
        ? encodeTaskAssignee("team", row.team_member_id)
        : encodeTaskAssignee("client", row.client_id!),
    );
  }

  // Fallback while rows still only live on legacy columns.
  const keys: string[] = [];
  if (legacyTeamMemberId) keys.push(encodeTaskAssignee("team", legacyTeamMemberId));
  if (legacyClientId) keys.push(encodeTaskAssignee("client", legacyClientId));
  return keys;
}

/**
 * "Anna, Acme" from assignee rows; falls back to the legacy member, then client.
 * `clientSuffix` marks clients, e.g. " (client)" on detail pages.
 */
export function formatAssigneeLabel(
  assignees: TaskAssigneeRef[],
  legacy: { member: TaskMemberRef | null; client: TaskClientRef | null },
  { clientSuffix = "", empty = "—" }: { clientSuffix?: string; empty?: string } = {},
): string {
  const names = [
    ...assignees.flatMap((row) => (row.team_member ? [row.team_member.member_name] : [])),
    ...assignees.flatMap((row) => (row.client ? [`${row.client.client_name}${clientSuffix}`] : [])),
  ];
  if (names.length > 0) return names.join(", ");
  if (legacy.member) return legacy.member.member_name;
  if (legacy.client) return `${legacy.client.client_name}${clientSuffix}`;
  return empty;
}
