import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the plans a team member works on, now and before, and those they manage or shoot:
// { planAssignments, roleAssignedPlans }
export async function fetchTeamMemberPlans(memberId) {
  const res = await axios({
    url: `${API_URL.GET_TEAM_MEMBER_PLANS.url}/${memberId}/production-plans`,
    method: API_URL.GET_TEAM_MEMBER_PLANS.type,
  });
  return res.data;
}

// Put a team member on a plan
export async function assignMemberToProductionPlan(memberId, planId) {
  const res = await axios({
    url: API_URL.CREATE_PLAN_ASSIGNMENT.url,
    method: API_URL.CREATE_PLAN_ASSIGNMENT.type,
    data: { member_id: memberId, production_plan_id: planId },
  });
  return res.data;
}

// End the work of a team member on a plan
export async function endProductionPlanAssignment(assignmentId) {
  const res = await axios({
    url: `${API_URL.END_PLAN_ASSIGNMENT.url}/${assignmentId}`,
    method: API_URL.END_PLAN_ASSIGNMENT.type,
  });
  return res.data;
}
