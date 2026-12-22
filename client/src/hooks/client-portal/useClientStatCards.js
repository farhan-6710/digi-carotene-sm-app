import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPostsForClientId } from "@/services/posts/postsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { buildClientStatCards } from "@/utils/client-portal/clientStatCards";

// The number cards on the dashboard and the account page of a client.
// When a list fails, only its cards have no number, and reload tries that list again
export function useClientStatCards(clientId) {
  const enabled = Boolean(clientId);

  // Fetch everything that is counted
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsForClientId(clientId),
    enabled,
  });
  const smProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled,
  });
  const devProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_DEV_PROJECTS(clientId),
    queryFn: () => fetchDevProjectsByClientId(clientId),
    enabled,
  });
  const otherProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_OTHER_PROJECTS(clientId),
    queryFn: () => fetchOtherProjectsByClientId(clientId),
    enabled,
  });
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled,
  });
  const bookings = useQuery({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS, queryFn: fetchShootBookings, enabled });

  const queries = [posts, smProjects, devProjects, otherProjects, plans, bookings];
  const failed = queries.filter((query) => query.isError);

  return {
    cards: buildClientStatCards({
      posts: posts.data,
      smProjects: smProjects.data,
      devProjects: devProjects.data,
      otherProjects: otherProjects.data,
      plans: plans.data,
      bookings: bookings.data,
    }),
    isLoading: queries.some((query) => query.isPending),
    error: failed[0]?.error.message,
    reload: () => failed.forEach((query) => void query.refetch()),
  };
}
