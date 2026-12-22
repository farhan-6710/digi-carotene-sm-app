import { fetchPostsForProjectId } from "@/services/posts/postsService";
import { fetchProjectById } from "@/services/projects/projectsService";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { orderTeamMembersByIds } from "@/utils/team/teamMemberDisplayUtils";

// Get a social media project with its posts and team members. The project is null when the user may not see it
export async function fetchProjectDetail(projectId) {
  const project = await fetchProjectById(projectId);
  if (!project) return { project: null, posts: [], teamMembers: [] };

  const memberIds = project.team_member_ids;
  const [posts, members] = await Promise.all([fetchPostsForProjectId(projectId), fetchTeamMembersByIds(memberIds)]);
  return { project, posts, teamMembers: orderTeamMembersByIds(members, memberIds) };
}
