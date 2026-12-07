import type { Rel, TaskAssigneeRow } from "@/features/tasks-management/types/taskRows";
import type { TaskAssigneeRef, TaskClientRef, TaskMemberRef } from "@/features/tasks-management/types/types";

const MISSING_NAME = "—";

export function pickRelation<T>(value: Rel<T>): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function mapAssigneeRows(rows: TaskAssigneeRow[] | null): TaskAssigneeRef[] {
  return (rows ?? [])
    .map((row) => {
      const team_member = pickRelation(row.team_members);
      const client = pickRelation(row.clients);
      return {
        team_member_id: row.team_member_id,
        client_id: row.client_id,
        team_member:
          team_member ??
          (row.team_member_id ? { id: row.team_member_id, member_name: MISSING_NAME } : null),
        client: client ?? (row.client_id ? { id: row.client_id, client_name: MISSING_NAME } : null),
      };
    })
    .filter((row) => Boolean(row.team_member_id || row.client_id));
}

/** Legacy rows without assignee links: one assignee from the single-assignee columns (team first). */
export function fallbackAssignees(
  teamMemberId: string | null,
  teamMember: TaskMemberRef | null,
  clientId: string | null,
  client: TaskClientRef | null,
): TaskAssigneeRef[] {
  if (teamMemberId) {
    return [
      {
        team_member_id: teamMemberId,
        client_id: null,
        team_member: teamMember ?? { id: teamMemberId, member_name: MISSING_NAME },
        client: null,
      },
    ];
  }
  if (clientId) {
    return [
      {
        team_member_id: null,
        client_id: clientId,
        team_member: null,
        client: client ?? { id: clientId, client_name: MISSING_NAME },
      },
    ];
  }
  return [];
}

/** Embedded client, else the project's client when ids match, else a placeholder with the project client's name. */
export function resolveClientRef(
  embedded: TaskClientRef | null,
  clientId: string | null,
  projectClient: TaskClientRef | null,
): TaskClientRef | null {
  if (embedded) return embedded;
  if (!clientId) return null;
  if (projectClient && projectClient.id === clientId) return projectClient;
  return { id: clientId, client_name: projectClient?.client_name ?? MISSING_NAME };
}
