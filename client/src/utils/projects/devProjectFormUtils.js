export const emptyDevProjectFormValues = () => ({
  projectName: "",
  clientId: "",
  managerId: "",
  teamMemberIds: [],
  description: "",
  repoUrl: "",
  stagingUrl: "",
  productionUrl: "",
  startDate: "",
  etaDate: "",
  status: "active",
});

export function devProjectToFormValues(project) {
  return {
    projectName: project.project_name,
    clientId: project.client_id,
    managerId: project.manager_id,
    teamMemberIds: project.team_member_ids ?? [],
    description: project.description ?? "",
    repoUrl: project.repo_url ?? "",
    stagingUrl: project.staging_url ?? "",
    productionUrl: project.production_url ?? "",
    startDate: project.start_date ?? "",
    etaDate: project.eta_date ?? "",
    status: project.status ?? "active",
  };
}
