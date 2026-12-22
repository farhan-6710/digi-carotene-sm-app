// True for those who may use the chat of a project: its client, admins, its manager and the people who work on it now.
// The same rule as in the database
export function canUseProjectChat({ project, teamMemberId, clientId, teamRole }) {
  if (clientId && project.client_id === clientId) return true;
  if (!teamMemberId) return false;
  return (
    teamRole === "admin" || project.manager_id === teamMemberId || project.team_member_ids.includes(teamMemberId)
  );
}

// The people to mention in the chat of a project: its manager, team and client without the reader, sorted by name.
// `roles` are the labels that the picker shows on a task. A project has none
export function getProjectChatPeople({ project, teamMembers, readerId }) {
  const team = [project.team_members, ...teamMembers].map((member) => ({
    id: member?.id,
    member_name: member?.member_name,
    kind: "team",
    roles: [],
  }));
  const client = { id: project.clients?.id, member_name: project.clients?.client_name, kind: "client", roles: [] };

  // The manager can also be in the list of team members
  const isFirst = (person, index, people) => people.findIndex(({ id }) => id === person.id) === index;
  return [...team, client]
    .filter((person) => person.id && person.member_name && person.id !== readerId)
    .filter(isFirst)
    .sort((a, b) => a.member_name.localeCompare(b.member_name));
}
