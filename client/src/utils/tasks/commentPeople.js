// The people a comment on this task can mention, by name: who raised it, does it or follows it, its project manager
// and the admins. Each person once
export function getCommentPeople(task, admins) {
  const people = [
    task.created_by,
    ...task.assignees.map((assignee) => assignee.team_member),
    ...task.followers,
    task.projects?.manager,
    ...admins,
  ].filter(Boolean);
  const byId = new Map(people.map(({ id, member_name }) => [id, { id, member_name }]));
  return [...byId.values()].toSorted((a, b) => a.member_name.localeCompare(b.member_name));
}
