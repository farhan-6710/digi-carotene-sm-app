// Whether someone manages, works on or created this project. A role that reads only its own projects still gets others
// from the server when it may see one of their tasks. It can't open or change those
export const isOwnProject = (project, teamMemberId) =>
  Boolean(teamMemberId) &&
  [project.manager_id, project.created_by, ...(project.team_member_ids ?? [])].includes(teamMemberId);
