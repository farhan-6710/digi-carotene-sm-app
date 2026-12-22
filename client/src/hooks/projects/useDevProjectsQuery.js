import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchDevProjectsScoped } from "@/services/projects/devProjectsService";
import { useFetch } from "@/hooks/shared/useFetch";

export function useDevProjectsQuery() {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(
    () => fetchDevProjectsScoped(teamRole, teamMemberId),
    [teamRole, teamMemberId],
  );

  const { data, isLoading, error, setError, reload } = useFetch(load, []);

  return { projects: data, isLoading, error, setError, reload };
}
