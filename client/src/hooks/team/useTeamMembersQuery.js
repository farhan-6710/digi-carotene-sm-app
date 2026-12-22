import { useCallback } from "react";

import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/hooks/shared/useFetch";

export function useTeamMembersQuery() {
  const load = useCallback(() => fetchTeamMembers(), []);
  const { data: members, isLoading, error, setError, reload } = useFetch(
    load,
    [],
  );

  return { members, isLoading, error, setError, reload };
}
