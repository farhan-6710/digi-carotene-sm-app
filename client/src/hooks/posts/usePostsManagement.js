import { useMemo } from "react";

import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { usePostDialog } from "@/hooks/posts/usePostDialog";
import { usePostsQuery } from "@/hooks/posts/usePostsQuery";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";
import { postsToSlots } from "@/utils/posts/postsSlots";

export function usePostsManagement(
  year,
  month,
  selectedClientIds,
  selectedProjectIds,
  statusFilter = POST_STATUS_SELECT_ALL,
) {
  const query = usePostsQuery(year, month);
  const filteredPosts = useMemo(
    () =>
      filterPostsByScope(query.posts, query.projects, {
        clientIds: selectedClientIds,
        projectIds: selectedProjectIds,
        status: statusFilter,
      }),
    [query.posts, query.projects, selectedClientIds, selectedProjectIds, statusFilter],
  );
  const filteredSlots = useMemo(
    () => postsToSlots(filteredPosts, year, month),
    [filteredPosts, year, month],
  );
  const dialogHook = usePostDialog({
    slots: filteredSlots,
    reload: query.reload,
    setError: query.setError,
  });

  return {
    isLoading: query.isLoading,
    error: query.error,
    projects: query.projects,
    filteredPosts,
    getSlot: (slotYear, slotMonth, date) =>
      filteredSlots.find(
        (slot) =>
          slot.year === slotYear &&
          slot.month === slotMonth &&
          slot.date === date,
      ),
    openEditDialog: dialogHook.openEditDialog,
    statusOptions: dialogHook.statusOptions,
    dialog: dialogHook.dialog,
  };
}
