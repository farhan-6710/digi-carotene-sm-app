import axios from "axios";

import { API_URL } from "@/constants/API";
import { isProjectManagerRole } from "@/constants/team/teamMemberRoles";

// Get all team members
export async function fetchTeamMembers() {
  const res = await axios({ url: API_URL.GET_TEAM_MEMBERS.url, method: API_URL.GET_TEAM_MEMBERS.type });
  return res.data;
}

// Get the team members with these ids
export async function fetchTeamMembersByIds(ids) {
  if (ids.length === 0) return [];

  const res = await axios({
    url: API_URL.GET_TEAM_MEMBERS.url,
    method: API_URL.GET_TEAM_MEMBERS.type,
    params: { ids: ids.join(",") },
  });
  return res.data;
}

// Get one team member. Null when they do not exist or the user may not see them
export async function fetchTeamMemberById(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_TEAM_MEMBER.url}/${id}`, method: API_URL.GET_TEAM_MEMBER.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the id and name of every admin
export async function fetchAdminTeamMembers() {
  const res = await axios({ url: API_URL.GET_ADMIN_TEAM_MEMBERS.url, method: API_URL.GET_ADMIN_TEAM_MEMBERS.type });
  return res.data;
}

// Get the team members who can manage a project
export async function fetchProjectManagers() {
  const members = await fetchTeamMembers();
  return members.filter((member) => isProjectManagerRole(member.team_role));
}

// Add every admin to a list of team members, because admins are on every project
export async function withAdminTeamMemberIds(teamMemberIds) {
  const admins = await fetchAdminTeamMembers();
  return [...new Set([...teamMemberIds, ...admins.map((admin) => admin.id)])];
}

// Add a team member
export async function createTeamMember(data) {
  const res = await axios({ url: API_URL.CREATE_TEAM_MEMBER.url, method: API_URL.CREATE_TEAM_MEMBER.type, data });
  return res.data;
}

// Change a team member
export async function updateTeamMember(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_TEAM_MEMBER.url}/${id}`,
    method: API_URL.UPDATE_TEAM_MEMBER.type,
    data,
  });
  return res.data;
}

// Delete a team member. params: { force: true } also ends and hands over their work
export async function deleteTeamMember(id, params) {
  const res = await axios({
    url: `${API_URL.DELETE_TEAM_MEMBER.url}/${id}`,
    method: API_URL.DELETE_TEAM_MEMBER.type,
    params,
  });
  return res.data;
}

// Delete team members one by one. Stops at the first one that fails
export async function deleteTeamMembersByIds(ids) {
  for (const id of new Set(ids)) await deleteTeamMember(id);
}
