export function normalizeOtherProjectRow(row, teamMemberIds = []) {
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

export function toOtherProjectColumns(input) {
  return {
    project_name: input.projectName,
    client_id: input.clientId,
    manager_id: input.managerId,
    description: input.description ?? null,
    start_date: input.startDate || null,
    eta_date: input.etaDate || null,
  };
}
