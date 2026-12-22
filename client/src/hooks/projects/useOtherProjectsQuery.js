import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchOtherProjectsScoped } from "@/services/projects/otherProjectsService";
import { useFetch } from "@/hooks/shared/useFetch";

export function useOtherProjectsQuery() {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(
    () => fetchOtherProjectsScoped(teamRole, teamMemberId),
    [teamRole, teamMemberId],
  );

  const { data, isLoading, error, setError, reload } = useFetch(load, []);

  return { projects: data, isLoading, error, setError, reload };
}
