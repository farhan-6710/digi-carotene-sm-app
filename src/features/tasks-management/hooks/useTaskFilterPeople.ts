import { useMemo } from "react";

import { ME_FILTER_VALUE, NO_REVIEWER_VALUE } from "@/features/tasks-management/constants/taskFilters";
import type { TaskFilterPeople } from "@/features/tasks-management/types/tasksFilterBar";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** Team members for the people filters: "Me" first; reviewers also get "No reviewer". */
export function useTaskFilterPeople(): TaskFilterPeople {
  const { items: members } = useLazyEntityList(fetchTeamMembers, { preload: true });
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
