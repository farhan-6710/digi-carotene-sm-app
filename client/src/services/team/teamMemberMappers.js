/** Friendly message for a duplicate email; otherwise the DB message. */
export function teamMemberSaveError(error) {
  if (error.code === "23505") {
    return new Error("A team member with this email already exists.");
  }
  return new Error(error.message ?? "Failed to save team member.");
}

export function toTeamMemberColumns(input) {
  return {
    member_name: input.memberName,
    email: input.email.trim().toLowerCase(),
    mobile_number: input.mobileNumber || null,
    team_role: input.teamRole,
    ...(input.onLeave !== undefined ? { on_leave: input.onLeave } : {}),
  };
}
