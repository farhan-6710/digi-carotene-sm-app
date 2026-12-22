import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useFetch } from "@/hooks/shared/useFetch";

export function useProjectsQuery() {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(
    () => fetchProjectsScoped(teamRole, teamMemberId),
    [teamRole, teamMemberId],
  );

  const {
    data: projects,
    isLoading,
    error,
    setError,
    reload,
  } = useFetch(load, []);

  return { projects, isLoading, error, setError, reload };
}
