// An admin, or the manager of the project or plan, may share it
export function canGenerateShareLink(isAdmin, teamMemberId, managerId) {
  if (isAdmin) return true;
  return Boolean(teamMemberId && managerId && teamMemberId === managerId);
}
