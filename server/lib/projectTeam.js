// The team of a project is in its own table, one for each kind of project. A row is active while ended_at is null.
// `teamTable` below is the name of that table

// A project with the ids of the people who work on it now, instead of their rows
export function withTeamMemberIds({ team, ...project }) {
  return { ...project, team_member_ids: team.map((row) => row.member_id) };
}

// True when this team member manages the project or works on it
export function isOwnProject(project, teamMemberId) {
  return project.manager_id === teamMemberId || project.team_member_ids.includes(teamMemberId);
}

// Who should be on the team: the chosen people and every admin, once each. The manager is not a part of it
async function findWantedIds(supabase, { manager_id, team_member_ids }) {
  const { data: admins } = await supabase.from("dc_team_members").select("id").eq("team_role", "admin").throwOnError();
  const ids = new Set([...team_member_ids, ...admins.map((admin) => admin.id)]);
  return [...ids].filter((id) => id && id !== manager_id);
}

// Make the team match the form. People who leave keep their row, as history
export async function saveProjectTeam(supabase, teamTable, projectId, body) {
  const wantedIds = await findWantedIds(supabase, body);
  const { data: rows } = await supabase
    .from(teamTable)
    .select("id, member_id, ended_at")
    .eq("project_id", projectId)
    .throwOnError();
  const now = new Date().toISOString();

  // End the work of those who are no longer wanted
  const activeRows = rows.filter((row) => row.ended_at === null);
  for (const row of activeRows.filter((active) => !wantedIds.includes(active.member_id))) {
    await supabase.from(teamTable).update({ ended_at: now }).eq("id", row.id).throwOnError();
  }

  // Bring back those who were on the team before, and add the others
  const activeIds = activeRows.map((row) => row.member_id);
  for (const member_id of wantedIds.filter((id) => !activeIds.includes(id))) {
    const endedRow = rows.find((row) => row.member_id === member_id);
    if (endedRow) {
      const values = { ended_at: null, started_at: now };
      await supabase.from(teamTable).update(values).eq("id", endedRow.id).throwOnError();
    } else {
      await supabase.from(teamTable).insert({ project_id: projectId, member_id }).throwOnError();
    }
  }
}

// End the work of the whole team. A closed project has no team
export async function endProjectTeam(supabase, teamTable, projectId) {
  await supabase
    .from(teamTable)
    .update({ ended_at: new Date().toISOString() })
    .eq("project_id", projectId)
    .is("ended_at", null)
    .throwOnError();
}
