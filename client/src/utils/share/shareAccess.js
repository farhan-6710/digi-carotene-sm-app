// An admin, or the manager of the project or plan, may share it
export function canCreateShareLink(isAdmin, teamMemberId, managerId) {
  if (isAdmin) return true;
  return Boolean(teamMemberId && managerId && teamMemberId === managerId);
}
