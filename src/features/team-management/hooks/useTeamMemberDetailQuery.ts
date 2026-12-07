import { useCallback, useMemo } from "react";

import type { MemberDetail } from "@/features/team-management/types/types";
import {
  splitMemberAssignments,
  splitMemberPlanAssignments,
} from "@/features/team-management/utils/teamMemberAssignmentUtils";
import {
  fetchMemberPlanAssignments,
  fetchMemberPlanRoleAssignments,
} from "@/services/production/productionPlanTeamMembersService";
import {
  fetchManagedProjects,
  fetchMemberAssignments,
  PROJECT_KINDS,
} from "@/services/projects/projectTeamMembersService";
import { fetchTeamMemberById } from "@/services/team/teamMembersService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: MemberDetail = {
  member: null,
  assignments: [],
  managedProjects: [],
  planAssignments: [],
  roleAssignedPlans: [],
};

export function useTeamMemberDetailQuery(memberId: string) {
  const load = useCallback(async (): Promise<MemberDetail> => {
    if (!memberId) return EMPTY;

    const [member, assignmentLists, managedLists, planAssignments, roleAssignedPlans] = await Promise.all([
      fetchTeamMemberById(memberId),
      Promise.all(PROJECT_KINDS.map((kind) => fetchMemberAssignments(kind, memberId))),
      Promise.all(PROJECT_KINDS.map((kind) => fetchManagedProjects(kind, memberId))),
      fetchMemberPlanAssignments(memberId),
      fetchMemberPlanRoleAssignments(memberId),
    ]);

    return {
      member,
      assignments: assignmentLists
        .flat()
        .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()),
      managedProjects: managedLists.flat().sort((a, b) => a.project_name.localeCompare(b.project_name)),
      planAssignments,
      roleAssignedPlans,
    };
  }, [memberId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  const { active: activeAssignments, past: pastAssignments } = useMemo(
    () => splitMemberAssignments(data.assignments),
    [data.assignments],
  );
  const { active: activePlanAssignments } = useMemo(
    () => splitMemberPlanAssignments(data.planAssignments),
    [data.planAssignments],
  );

  return {
    ...data,
    activeAssignments,
    pastAssignments,
    activePlanAssignments,
    isLoading,
    error,
    setError,
    reload,
  };
}
