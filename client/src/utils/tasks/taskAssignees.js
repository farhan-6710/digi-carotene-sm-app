// "Anna, Ravi" from the assignees of a task. empty: the text when there are none
export function formatAssigneeLabel(assignees, { empty = "—" } = {}) {
  return assignees.map((row) => row.team_member.member_name).join(", ") || empty;
}
