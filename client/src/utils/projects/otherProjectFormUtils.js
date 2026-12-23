// The form of an "other" project starts from the saved project, or empty for a new one (project: null)
export function toOtherProjectForm(project) {
  return {
    projectName: project?.project_name ?? "",
    clientId: project?.client_id ?? "",
    managerId: project?.manager_id ?? "",
    teamMemberIds: project?.team_member_ids ?? [],
    description: project?.description ?? "",
    startDate: project?.start_date ?? "",
    etaDate: project?.eta_date ?? "",
    isActive: project?.is_active ?? true,
  };
}

// What the server saves. It trims the text and checks every value
export function toOtherProjectData(form) {
  return {
    project_name: form.projectName,
    client_id: form.clientId,
    manager_id: form.managerId,
    team_member_ids: form.teamMemberIds,
    description: form.description,
    start_date: form.startDate || null,
    eta_date: form.etaDate || null,
    is_active: form.isActive,
  };
}
