import { useCallback, useMemo } from "react";

import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchProjects } from "@/services/projects/projectsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/hooks/shared/useFetch";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

const EMPTY_DATASET = {
  posts: [],
  clients: [],
  teamMembers: [],
  projects: [],
};

/** Posts / clients / team / projects for the agency tabs, plus posts in the picked period. */
export function useAnalyticsData(filter) {
  const load = useCallback(async () => {
    const [posts, clients, teamMembers, projects] = await Promise.all([
      fetchAllPosts(),
      fetchClients(),
      fetchTeamMembers(),
      fetchProjects(),
    ]);

    return { posts, clients, teamMembers, projects };
  }, []);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY_DATASET);

  // Same query + same date field (to_be_posted_date) as the team Dashboard "Posts" tile.
  const filteredPosts = useMemo(() => {
    const range = resolveDateFiltersRange(filter);
    return range ? filterPostsByDateRange(data.posts, range) : data.posts;
  }, [data.posts, filter]);

  return { data, filteredPosts, isLoading, error, reload };
}
