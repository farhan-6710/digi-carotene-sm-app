import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { postsToSlots } from "@/features/posts-management/utils/postsSlots";
import { fetchPostsForMonth } from "@/services/posts/postsService";
import { fetchProjectsScoped, resolveScopedProjectIds } from "@/services/projects/projectsService";
import { useFetch } from "@/shared/hooks/useFetch";

export function usePostsQuery(year, month) {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(async () => {
    const projectIds = await resolveScopedProjectIds(teamRole, teamMemberId);
    const [posts, projects] = await Promise.all([
      fetchPostsForMonth(year, month, projectIds),
      fetchProjectsScoped(teamRole, teamMemberId),
    ]);

    return { posts, projects };
  }, [year, month, teamRole, teamMemberId]);

  const {
    data,
    isLoading,
    error,
    setError,
    reload,
  } = useFetch(
    load,
    { posts: [], projects: [] },
  );

  const slots = useMemo(
    () => postsToSlots(data.posts, year, month),
    [data.posts, year, month],
  );

  const getSlot = useCallback(
    (slotYear, slotMonth, date) =>
      slots.find(
        (slot) =>
          slot.year === slotYear &&
          slot.month === slotMonth &&
          slot.date === date,
      ),
    [slots],
  );

  return {
    posts: data.posts,
    projects: data.projects,
    slots,
    isLoading,
    error,
    setError,
    reload,
    getSlot,
  };
}
