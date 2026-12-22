import {
  fetchMemberPlanAssignments,
  fetchMemberPlanRoleAssignments,
} from "@/services/production-plans/productionPlanTeamMembersService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";

// Get the projects and production plans a team member works on, now and before
export async function fetchTeamMemberWork(memberId) {
  const [{ assignments, managedProjects }, planAssignments, roleAssignedPlans] = await Promise.all([
    fetchTeamMemberProjects(memberId),
    fetchMemberPlanAssignments(memberId),
    fetchMemberPlanRoleAssignments(memberId),
  ]);
  return { assignments, managedProjects, planAssignments, roleAssignedPlans };
}
