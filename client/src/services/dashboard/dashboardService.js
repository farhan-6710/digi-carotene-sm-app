import { fetchClients } from "@/services/clients/clientsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { fetchAllPosts, fetchNotPostedPosts, fetchTodayPosts } from "@/services/posts/postsService";

export async function fetchTeamDashboardPostsBundle() {
  const [clients, teamMembers, todayPosts, notPostedPosts, posts] =
    await Promise.all([
      fetchClients(),
      fetchTeamMembers(),
      fetchTodayPosts(),
      fetchNotPostedPosts(),
      fetchAllPosts(),
    ]);

  return {
    clients,
    teamMembers,
    todayPosts,
    notPostedPosts,
    posts,
  };
}
