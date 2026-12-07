import type {
  CreateOtherProjectInput,
  OtherProjectListItem,
} from "@/features/other-projects/types/types";

export type OtherProjectRow = {
  id: string;
  project_name: string;
  client_id: string;
  manager_id: string;
  description: string | null;
  start_date: string | null;
  eta_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  clients: OtherProjectListItem["clients"] | OtherProjectListItem["clients"][];
  team_members:
    | OtherProjectListItem["team_members"]
    | OtherProjectListItem["team_members"][];
};

export function normalizeOtherProjectRow(
  row: OtherProjectRow,
  teamMemberIds: string[] = [],
): OtherProjectListItem {
  const client = Array.isArray(row.clients)
    ? (row.clients[0] ?? null)
    : row.clients;
  const manager = Array.isArray(row.team_members)
    ? (row.team_members[0] ?? null)
    : row.team_members;

  return {
    id: row.id,
    project_name: row.project_name,
    client_id: row.client_id,
    manager_id: row.manager_id,
    description: row.description,
    start_date: row.start_date,
    eta_date: row.eta_date,
    is_active: row.is_active ?? true,
    created_at: row.created_at,
    updated_at: row.updated_at,
    clients: client,
    team_members: manager,
    team_member_ids: teamMemberIds,
  };
}

export function toOtherProjectColumns(input: CreateOtherProjectInput) {
  return {
    project_name: input.projectName,
    client_id: input.clientId,
    manager_id: input.managerId,
    description: input.description ?? null,
    start_date: input.startDate || null,
    eta_date: input.etaDate || null,
  };
}
