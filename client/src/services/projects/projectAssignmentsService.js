import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the projects a team member works on, now and before, and those they manage: { assignments, managedProjects }
export async function fetchTeamMemberProjects(memberId) {
  const res = await axios({
    url: `${API_URL.GET_TEAM_MEMBER_PROJECTS.url}/${memberId}/projects`,
    method: API_URL.GET_TEAM_MEMBER_PROJECTS.type,
  });
  return res.data;
}

// Put a team member on a project. kind: "sm", "dev" or "other"
export async function createProjectAssignment(kind, memberId, projectId) {
  const res = await axios({
    url: `${API_URL.CREATE_PROJECT_ASSIGNMENT.url}/${kind}/assignments`,
    method: API_URL.CREATE_PROJECT_ASSIGNMENT.type,
    data: { member_id: memberId, project_id: projectId },
  });
  return res.data;
}

// End the work of a team member on a project
export async function endProjectAssignment(kind, assignmentId) {
  const res = await axios({
    url: `${API_URL.END_PROJECT_ASSIGNMENT.url}/${kind}/assignments/${assignmentId}`,
    method: API_URL.END_PROJECT_ASSIGNMENT.type,
  });
  return res.data;
}
