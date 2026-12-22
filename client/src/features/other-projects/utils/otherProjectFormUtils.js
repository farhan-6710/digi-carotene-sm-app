export const emptyOtherProjectFormValues = () => ({
  projectName: "",
  clientId: "",
  managerId: "",
  teamMemberIds: [],
  description: "",
  startDate: "",
  etaDate: "",
  isActive: true,
});

export function otherProjectToFormValues(project) {
  return {
    projectName: project.project_name,
    clientId: project.client_id,
    managerId: project.manager_id,
    teamMemberIds: project.team_member_ids ?? [],
    description: project.description ?? "",
    startDate: project.start_date ?? "",
    etaDate: project.eta_date ?? "",
    isActive: project.is_active ?? true,
  };
}
