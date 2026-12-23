import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchDevProjects } from "@/services/projects/devProjectsService";
import { fetchOtherProjects } from "@/services/projects/otherProjectsService";
import { fetchProjects } from "@/services/projects/projectsService";

const NO_PROJECTS = [];

// The projects a task can belong to: { sm, dev, other }. When one kind fails to load, the others can still be picked
export function useTaskProjects() {
  const sm = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects });
  const dev = useQuery({ queryKey: QUERY_KEYS.DEV_PROJECTS, queryFn: fetchDevProjects });
  const other = useQuery({ queryKey: QUERY_KEYS.OTHER_PROJECTS, queryFn: fetchOtherProjects });

  return {
    projects: {
      sm: sm.data ?? NO_PROJECTS,
      dev: dev.data ?? NO_PROJECTS,
      other: other.data ?? NO_PROJECTS,
    },
    isLoading: sm.isPending || dev.isPending || other.isPending,
    isMissingSome: sm.isLoadingError || dev.isLoadingError || other.isLoadingError,
  };
}
