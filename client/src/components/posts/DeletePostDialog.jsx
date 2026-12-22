import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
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
      showToast("success", "Post removed successfully.");
      void refreshPosts(queryClient);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Remove post?"
      description="This removes the post from the current day. This action cannot be undone."
      confirmLabel="Remove Post"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
