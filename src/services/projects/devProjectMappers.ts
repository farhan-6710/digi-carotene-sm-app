import {
  DEV_PROJECT_STATUSES,
  type DevProjectStatus,
} from "@/features/dev-projects/constants/devProjectStatus";
import type {
  CreateDevProjectInput,
  DevProjectListItem,
} from "@/features/dev-projects/types/types";

export type DevProjectRow = {
  id: string;
  project_name: string;
  client_id: string;
  manager_id: string;
  description: string | null;
  repo_url: string | null;
  staging_url: string | null;
  production_url: string | null;
  start_date: string | null;
  eta_date: string | null;
  status: string | null;
  created_at: string;
  updated_at: string;
  clients: DevProjectListItem["clients"] | DevProjectListItem["clients"][];
  team_members:
    | DevProjectListItem["team_members"]
    | DevProjectListItem["team_members"][];
};

function normalizeDevProjectStatus(value: string | null): DevProjectStatus {
  if (
    value &&
    (DEV_PROJECT_STATUSES as readonly string[]).includes(value)
  ) {
    return value as DevProjectStatus;
  }
  return "active";
}

export function normalizeDevProjectRow(
  row: DevProjectRow,
  teamMemberIds: string[] = [],
): DevProjectListItem {
  const client = Array.isArray(row.clients)
    ? (row.clients[0] ?? null)
    : row.clients;
  const manager = Array.isArray(row.team_members)
    ? (row.team_members[0] ?? null)
    : row.team_members;
  const status = normalizeDevProjectStatus(row.status);

  return {
    id: row.id,
    project_name: row.project_name,
    client_id: row.client_id,
    manager_id: row.manager_id,
    description: row.description,
    repo_url: row.repo_url,
    staging_url: row.staging_url,
    production_url: row.production_url,
    start_date: row.start_date,
    eta_date: row.eta_date,
    status,
    is_active: status === "active",
    created_at: row.created_at,
    updated_at: row.updated_at,
    clients: client,
    team_members: manager,
    team_member_ids: teamMemberIds,
  };
}

export function toDevProjectColumns(input: CreateDevProjectInput) {
  return {
    project_name: input.projectName,
    client_id: input.clientId,
    manager_id: input.managerId,
    description: input.description ?? null,
    repo_url: input.repoUrl ?? null,
    staging_url: input.stagingUrl ?? null,
    production_url: input.productionUrl ?? null,
    start_date: input.startDate || null,
    eta_date: input.etaDate || null,
    status: input.status ?? "active",
  };
}
