import { useCallback } from "react";

import { fetchClients } from "@/services/clients/clientsService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useClientsQuery() {
  const load = useCallback(() => fetchClients(), []);
  const {
    data: clients,
    isLoading,
    error,
    setError,
    reload,
  } = useFetch(load, []);

  return { clients, isLoading, error, setError, reload };
}
