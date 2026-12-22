import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { ME_FILTER_VALUE, NO_REVIEWER_VALUE } from "@/constants/tasks/taskFilters";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

const NO_MEMBERS = [];

/** Team members for the people filters: "Me" first; reviewers also get "No reviewer". */
export function useTaskFilterPeople() {
  const membersQuery = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });
  const members = membersQuery.data ?? NO_MEMBERS;
  const people = useMemo(
    () => [
      { value: ME_FILTER_VALUE, label: "Me" },
      ...members.map((member) => ({ value: member.id, label: member.member_name })),
    ],
    [members],
  );
  const reviewers = useMemo(() => [{ value: NO_REVIEWER_VALUE, label: "No reviewer" }, ...people], [people]);
  return { people, reviewers };
}
