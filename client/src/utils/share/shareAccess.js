export function canGenerateShareLink(teamRole, teamMemberId, managerId) {
  if (teamRole === "admin") return true;
  return Boolean(teamMemberId && managerId && teamMemberId === managerId);
}
