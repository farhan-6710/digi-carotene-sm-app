import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTaskComment } from "@/services/tasks/taskCommentsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a comment of a task
export function DeleteCommentDialog({ commentId, taskId, open, onOpenChange }) {
  const queryClient = useQueryClient();

  // Delete the comment, then load the comments again
  const deleteMutation = useMutation({
    mutationFn: () => deleteTaskComment(commentId),
    onSuccess: async () => {
      showToast("success", "Comment deleted.");
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_COMMENTS(taskId) });
      onOpenChange(false);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete this comment?"
      description="It can't be undone. Replies to it stay."
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
