import { useMemo } from "react";

import { MultiSelect } from "@/components/shared/MultiSelect";
import { getProjectDisplayLabel } from "@/utils/projects/projectForm";

// Filters posts by client and project. Choosing clients leaves only their projects to choose.
// filters: from usePostsFilterParams
export function ClientProjectFilters({ projects, filters }) {
  const { clientIds, projectIds, setClientIds, setProjectIds } = filters;

  // Every client once, by name
  const clientOptions = useMemo(() => {
    const nameById = new Map(
      projects.filter((project) => project.clients).map((project) => [project.client_id, project.clients.client_name]),
    );
    return [...nameById]
      .map(([id, name]) => ({ value: id, label: name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [projects]);

  const projectOptions = projects
    .filter((project) => clientIds.length === 0 || clientIds.includes(project.client_id))
    .sort((a, b) => a.project_name.localeCompare(b.project_name))
    .map((project) => ({ value: project.id, label: getProjectDisplayLabel(project) }));

  return (
    <>
      <MultiSelect
        isFilter
        label="Client"
        value={clientIds}
        onChange={setClientIds}
        options={clientOptions}
        placeholder="All clients"
        emptyMessage="No clients available."
      />
      <MultiSelect
        isFilter
        label="Project"
        value={projectIds}
        onChange={setProjectIds}
        options={projectOptions}
        placeholder="All projects"
        emptyMessage="No projects available."
      />
    </>
  );
}
