import { fetchTeamMemberPlans } from "@/services/production-plans/planAssignmentsService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";

// Get the projects and production plans a team member works on, now and before
export async function fetchTeamMemberWork(memberId) {
  const [projects, plans] = await Promise.all([
    fetchTeamMemberProjects(memberId),
    fetchTeamMemberPlans(memberId),
  ]);
  return { ...projects, ...plans };
}
