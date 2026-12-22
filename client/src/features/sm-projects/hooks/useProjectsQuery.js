import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useFetch } from "@/shared/hooks/useFetch";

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
