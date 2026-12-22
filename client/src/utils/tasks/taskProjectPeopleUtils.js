/** Manager + active project team rows (deduped). */
export function getProjectAssociatedMemberIds(project) {
  const ids = new Set([project.manager_id, ...(project.team_member_ids ?? [])]);
  return [...ids];
}

export function getProjectClientId(project) {
  return project.client_id || project.clients?.id || null;
}

export function toTaskProjectPeopleSource(project) {
  return {
    manager_id: project.manager_id,
    client_id: project.client_id,
    clients: project.clients,
    team_member_ids: project.team_member_ids ?? [],
  };
}
