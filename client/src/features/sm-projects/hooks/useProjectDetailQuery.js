import { useCallback } from "react";

import { fetchPostsForProjectId } from "@/services/posts/postsService";
import { orderTeamMembersByIds } from "@/features/team-management/utils/teamMemberDisplayUtils";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { fetchProjectById } from "@/services/projects/projectsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY = { project: null, posts: [], teamMembers: [] };

export function useProjectDetailQuery(projectId) {
  const load = useCallback(async () => {
    if (!projectId) {
      return EMPTY;
    }

    const project = await fetchProjectById(projectId);
    if (!project) {
      return EMPTY;
    }

    const memberIds = project.team_member_ids;
    const [posts, memberRows] = await Promise.all([
      fetchPostsForProjectId(projectId),
      memberIds.length > 0
        ? fetchTeamMembersByIds(memberIds)
        : Promise.resolve([]),
    ]);

    return {
      project,
      posts,
      teamMembers: orderTeamMembersByIds(memberRows, memberIds),
    };
  }, [projectId]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  return {
    project: data.project,
    posts: data.posts,
    teamMembers: data.teamMembers,
    isLoading,
    error,
    reload,
  };
}
