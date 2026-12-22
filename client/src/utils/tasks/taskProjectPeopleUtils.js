/** Manager + active project team rows (deduped). */
export function getProjectAssociatedMemberIds(project) {
  const ids = new Set([project.manager_id, ...(project.team_member_ids ?? [])]);
  return [...ids];
}
