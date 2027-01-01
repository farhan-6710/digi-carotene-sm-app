import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchPostsByClientId } from "@/services/posts/postsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { isOwnProject } from "@/utils/projects/isOwnProject";

// The projects of all three kinds, the production plans and the posts of a client, one query each.
// What this person may not see is not loaded, so use isLoading: isPending stays true for it
export function useClientWork(clientId) {
  const { teamMemberId } = useAuth();
  const { can, getScope } = usePermission();
  const canOpen = (project) => getScope("projects.read") === "all" || isOwnProject(project, teamMemberId);

  const projects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    // The page of a social media project opens only for its own people
    select: (rows) => rows.filter(canOpen),
    enabled: can("projects.read"),
  });
  const devProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_DEV_PROJECTS(clientId),
    queryFn: () => fetchDevProjectsByClientId(clientId),
    enabled: can("projects.read"),
  });
  const otherProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_OTHER_PROJECTS(clientId),
    queryFn: () => fetchOtherProjectsByClientId(clientId),
    enabled: can("projects.read"),
  });
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled: can("productionPlans.read"),
  });
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsByClientId(clientId),
    enabled: can("posts.read"),
  });

  return { projects, devProjects, otherProjects, plans, posts };
}
