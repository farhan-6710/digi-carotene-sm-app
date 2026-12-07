import { useMemo } from "react";

import {
  POST_STATUS_SELECT_ALL,
  type PostStatusSelectId,
} from "@/features/posts-management/constants/postStatusSelect";
import { usePostDialog } from "@/features/posts-management/hooks/usePostDialog";
import { usePostsQuery } from "@/features/posts-management/hooks/usePostsQuery";
import { filterPostsByScope } from "@/features/posts-management/utils/postsFilterUtils";
import { postsToSlots } from "@/features/posts-management/utils/postsSlots";

export function usePostsManagement(
  year: number,
  month: number,
  selectedClientIds: string[],
  selectedProjectIds: string[],
  statusFilter: PostStatusSelectId = POST_STATUS_SELECT_ALL,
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
    getSlot: (slotYear: number, slotMonth: number, date: number) =>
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
