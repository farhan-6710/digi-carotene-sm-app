import { useQuery } from "@tanstack/react-query";

import { SocialMediaProjectFormSheet } from "@/components/projects/SocialMediaProjectFormSheet";
import { ProjectsList } from "@/components/projects/ProjectsList";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteProjectsByIds, fetchProjects } from "@/services/projects/projectsService";

// The list of social media projects
export function SocialMediaProjectsPage() {
  // Fetch the projects using the projects API
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects });

  return (
    <ProjectsList
      activeTab="social-media"
      title="Social media projects"
      description="Open a project to see its posts, tasks and team."
      projects={projects}
      AddSheet={SocialMediaProjectFormSheet}
      hasLinks
      buildPath={buildProjectDetailPath}
      deleteByIds={deleteProjectsByIds}
    />
  );
}
