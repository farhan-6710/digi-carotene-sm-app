export function getTeamMemberInitials(memberName) {
  const parts = memberName.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  return memberName.slice(0, 2).toUpperCase() || "?";
}

export function orderTeamMembersByIds(members, memberIds) {
  const byId = new Map(members.map((member) => [member.id, member]));

  return memberIds.flatMap((id) => {
    const member = byId.get(id);
    return member ? [member] : [];
  });
}

// role: { name } of a team member, or null while an admin has not given them one
export function getRoleName(role) {
  return role?.name ?? "No role";
}
