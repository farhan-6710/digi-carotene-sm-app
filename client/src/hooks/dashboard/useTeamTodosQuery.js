import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTeamTodosForMember } from "@/services/dashboard/teamTodosService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = [];

export function useTeamTodosQuery() {
  const { teamMemberId } = useAuth();

  const load = useCallback(async () => {
    if (!teamMemberId) return EMPTY;
    return fetchTeamTodosForMember(teamMemberId);
  }, [teamMemberId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    todos: data,
    isLoading,
    error,
    setError,
    reload,
    teamMemberId,
  };
}
