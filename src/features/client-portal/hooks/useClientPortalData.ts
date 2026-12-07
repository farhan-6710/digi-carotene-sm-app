import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { ClientPortalData } from "@/features/client-portal/types/types";
import { fetchClientById } from "@/services/clients/clientsService";
import { fetchPostsForClientId } from "@/services/posts/postsService";
import { fetchProductionPlansByClientId } from "@/services/production/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY_PORTAL_DATA: ClientPortalData = {
  client: null,
  projects: [],
  devProjects: [],
  otherProjects: [],
  posts: [],
  productionPlans: [],
};

/** Everything the signed-in client sees. Any failure blanks the data and shows the message. */
export function useClientPortalData() {
  const { clientId } = useAuth();

  const load = useCallback(async (): Promise<ClientPortalData> => {
    if (!clientId) throw new Error("No client linked to your account.");
    const client = await fetchClientById(clientId);
    if (!client) throw new Error("Your client record could not be found.");

    const [projects, devProjects, otherProjects, posts, productionPlans] = await Promise.all([
      fetchProjectsByClientId(clientId),
      fetchDevProjectsByClientId(clientId),
      fetchOtherProjectsByClientId(clientId),
      fetchPostsForClientId(clientId),
      fetchProductionPlansByClientId(clientId),
    ]);
    return { client, projects, devProjects, otherProjects, posts, productionPlans };
  }, [clientId]);

  return useFetch(load, EMPTY_PORTAL_DATA);
}
