import { useQuery } from "@tanstack/react-query";

import { OtherProjectFormSheet } from "@/components/projects/OtherProjectFormSheet";
import { ProjectsList } from "@/components/projects/ProjectsList";
import { buildOtherProjectDetailPath } from "@/constants/routes/otherProjectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteOtherProjectsByIds, fetchOtherProjects } from "@/services/projects/otherProjectsService";

// The list of other projects
export function OtherProjectsPage() {
  // Fetch the projects using the projects API
  const projects = useQuery({ queryKey: QUERY_KEYS.OTHER_PROJECTS, queryFn: fetchOtherProjects });

  return (
    <ProjectsList
      activeTab="other"
      title="Other projects"
      description="Keep track of work such as photo shoots and brand books. Open a project to see its tasks and team."
      projects={projects}
      AddSheet={OtherProjectFormSheet}
      buildPath={buildOtherProjectDetailPath}
      deleteByIds={deleteOtherProjectsByIds}
    />
  );
}
