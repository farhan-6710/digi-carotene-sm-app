import { useCallback } from "react";

import { fetchClientById } from "@/services/clients/clientsService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = {
  client: null,
  projects: [],
  devProjects: [],
  otherProjects: [],
  productionPlans: [],
};

export function useClientDetailQuery(clientId) {
  const load = useCallback(async () => {
    if (!clientId) {
      return EMPTY;
    }

    const [client, projects, devProjects, otherProjects, productionPlans] =
      await Promise.all([
        fetchClientById(clientId),
        fetchProjectsByClientId(clientId),
        fetchDevProjectsByClientId(clientId),
        fetchOtherProjectsByClientId(clientId),
        fetchProductionPlansByClientId(clientId),
      ]);

    return { client, projects, devProjects, otherProjects, productionPlans };
  }, [clientId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    client: data.client,
    projects: data.projects,
    devProjects: data.devProjects,
    otherProjects: data.otherProjects,
    productionPlans: data.productionPlans,
    isLoading,
    error,
    setError,
    reload,
  };
}
