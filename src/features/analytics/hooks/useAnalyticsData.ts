import { useCallback, useMemo } from "react";

import type { AnalyticsDataset } from "@/features/analytics/types/types";
import { filterPostsByDateRange } from "@/features/analytics/utils/analyticsFilterUtils";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchProjects } from "@/services/projects/projectsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/shared/hooks/useFetch";
import type { DateFiltersTwoFilterState } from "@/shared/types/formControls";
import { resolveDateFiltersTwoRange } from "@/shared/utils/dateFiltersTwoUtils";

const EMPTY_DATASET: AnalyticsDataset = {
  posts: [],
  clients: [],
  teamMembers: [],
  projects: [],
};

/** Posts / clients / team / projects for the agency tabs, plus posts in the picked period. */
export function useAnalyticsData(filter: DateFiltersTwoFilterState) {
  const load = useCallback(async (): Promise<AnalyticsDataset> => {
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
    const range = resolveDateFiltersTwoRange(filter);
    return range ? filterPostsByDateRange(data.posts, range) : data.posts;
  }, [data.posts, filter]);

  return { data, filteredPosts, isLoading, error, reload };
}
