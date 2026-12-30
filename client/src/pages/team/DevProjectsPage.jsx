import { useQuery } from "@tanstack/react-query";

import { DevProjectFormSheet } from "@/components/projects/DevProjectFormSheet";
import { ProjectsList } from "@/components/projects/ProjectsList";
import { DEV_PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/projects/projectStatus";
import { buildDevProjectDetailPath } from "@/constants/routes/devProjectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteDevProjectsByIds, fetchDevProjects } from "@/services/projects/devProjectsService";

// The list of development projects
export function DevelopmentProjectsPage() {
  // Fetch the projects using the projects API
  const projects = useQuery({ queryKey: QUERY_KEYS.DEV_PROJECTS, queryFn: fetchDevProjects });

  return (
    <ProjectsList
      activeTab="development"
      title="Development projects"
      description="Open a website or app project to see its tasks, team and links."
      projects={projects}
      AddSheet={DevProjectFormSheet}
      statusOptions={DEV_PROJECT_STATUS_FILTER_OPTIONS}
      hasLinks
      buildPath={buildDevProjectDetailPath}
      deleteByIds={deleteDevProjectsByIds}
    />
  );
}
