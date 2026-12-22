import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchProductionPlansScoped } from "@/services/production/productionPlansService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY = { plans: [], clients: [] };

export function useProductionPlansQuery() {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(async () => {
    const [plans, clients] = await Promise.all([
      fetchProductionPlansScoped(teamRole, teamMemberId),
      fetchClients(),
    ]);
    return { plans, clients };
  }, [teamRole, teamMemberId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    plans: data.plans,
    clients: data.clients,
    isLoading,
    error,
    setError,
    reload,
  };
}
