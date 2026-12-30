// The form of a development project starts from the saved project, or empty for a new one (project: null)
export function toDevProjectForm(project) {
  return {
    projectName: project?.project_name ?? "",
    clientId: project?.client_id ?? "",
    managerId: project?.manager_id ?? "",
    teamMemberIds: project?.team_member_ids ?? [],
    description: project?.description ?? "",
    startDate: project?.start_date ?? "",
    etaDate: project?.eta_date ?? "",
    repoUrl: project?.repo_url ?? "",
    stagingUrl: project?.staging_url ?? "",
    productionUrl: project?.production_url ?? "",
    status: project?.status ?? "active",
  };
}

// What the server saves. It trims the text and checks every value
export function toDevProjectData(form) {
  return {
    project_name: form.projectName,
    client_id: form.clientId,
    manager_id: form.managerId,
    team_member_ids: form.teamMemberIds,
    description: form.description,
    start_date: form.startDate || null,
    eta_date: form.etaDate || null,
    repo_url: form.repoUrl,
    staging_url: form.stagingUrl,
    production_url: form.productionUrl,
    status: form.status,
  };
}
