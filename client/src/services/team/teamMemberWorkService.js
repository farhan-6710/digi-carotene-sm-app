import {
  fetchMemberPlanAssignments,
  fetchMemberPlanRoleAssignments,
} from "@/services/production-plans/productionPlanTeamMembersService";
import {
  fetchManagedProjects,
  fetchMemberAssignments,
  PROJECT_KINDS,
} from "@/services/projects/projectTeamMembersService";

// Get the projects and production plans a team member works on, now and before
export async function fetchTeamMemberWork(memberId) {
  const [assignmentLists, managedLists, planAssignments, roleAssignedPlans] = await Promise.all([
    Promise.all(PROJECT_KINDS.map((kind) => fetchMemberAssignments(kind, memberId))),
    Promise.all(PROJECT_KINDS.map((kind) => fetchManagedProjects(kind, memberId))),
    fetchMemberPlanAssignments(memberId),
    fetchMemberPlanRoleAssignments(memberId),
  ]);
  return {
    // Newest first
    assignments: assignmentLists.flat().sort((a, b) => new Date(b.started_at) - new Date(a.started_at)),
    managedProjects: managedLists.flat().sort((a, b) => a.project_name.localeCompare(b.project_name)),
    planAssignments,
    roleAssignedPlans,
  };
}
