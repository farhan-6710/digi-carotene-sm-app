import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTodo } from "@/services/todos/todosService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a to-do. It stays open when deleting failed
export function DeleteTodoDialog({ todo, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the to-do. Refresh after a failure too: it may already be gone
  const deleteMutation = useMutation({
    mutationFn: () => deleteTodo(todo.id),
    onSuccess: () => {
      showToast("success", "To-do deleted.");
      onOpenChange(false);
      onDeleted?.();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TODOS }),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete to-do?"
      description="This permanently removes the to-do. This cannot be undone."
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
