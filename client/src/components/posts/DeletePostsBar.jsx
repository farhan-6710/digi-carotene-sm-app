import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { deletePostsByIds } from "@/services/posts/postsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// How many posts are selected, with the buttons to clear or delete them
export function DeletePostsBar({ selectedIds, onClear }) {
  const queryClient = useQueryClient();

  // Delete the selected posts. When one fails, the ones before it are already gone, so always refresh
  const deleteMutation = useMutation({
    mutationFn: () => deletePostsByIds(selectedIds),
    onSuccess: () => {
      showToast("success", "Selected posts deleted.");
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => void refreshPosts(queryClient),
  });

  return (
    <BulkDeleteBar
      selectedCount={selectedIds.length}
      singularLabel="post"
      pluralLabel="posts"
      isDeleting={deleteMutation.isPending}
      onClear={onClear}
      onConfirmDelete={() => deleteMutation.mutateAsync()}
    />
  );
}
