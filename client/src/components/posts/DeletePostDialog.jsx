import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { deletePost } from "@/services/posts/postsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a post
export function DeletePostDialog({ post, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the post, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deletePost(post.id),
    onSuccess: () => {
      showToast("success", "Post deleted.");
      void refreshPosts(queryClient);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete post?"
      description="This cannot be undone. If it came from a production plan, its content can be added to the calendar again."
      confirmLabel="Delete post"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
