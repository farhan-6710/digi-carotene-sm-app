import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchPostsForDate } from "@/services/posts/postsService";
import { fetchProjectsScoped, resolveScopedProjectIds } from "@/services/projects/projectsService";
import { serializeUrlDate } from "@/shared/utils/urlDateParams";
import { useFetch } from "@/shared/hooks/useFetch";

export function usePostsDayQuery(date) {
  const { teamRole, teamMemberId } = useAuth();
  const dateKey = date ? serializeUrlDate(date) : "";

  const load = useCallback(async () => {
    if (!dateKey) {
      return { posts: [], projects: [] };
    }

    const projectIds = await resolveScopedProjectIds(teamRole, teamMemberId);
    const [posts, projects] = await Promise.all([
      fetchPostsForDate(dateKey, projectIds),
      fetchProjectsScoped(teamRole, teamMemberId),
    ]);

    return { posts, projects };
  }, [dateKey, teamRole, teamMemberId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, {
    posts: [],
    projects: [],
  });

  return {
    posts: data.posts,
    projects: data.projects,
    isLoading,
    error,
    setError,
    reload,
  };
}
