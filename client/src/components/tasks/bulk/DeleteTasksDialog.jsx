import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { deleteTasks } from "@/services/tasks/tasksService";
import { formatBulkDeleteMessage } from "@/utils/shared/bulkDeleteMessage";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// Asks before deleting the selected tasks
export function DeleteTasksDialog({ ids, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the tasks. When some may not be deleted the others are already gone, so always refresh
  const deleteMutation = useMutation({
    mutationFn: () => deleteTasks(ids),
    onSuccess: () => {
      showToast("success", "Selected tasks deleted.");
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      onOpenChange(false);
      return refreshTasks(queryClient);
    },
  });

  return (
    <DeleteConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete selected?"
      description="This cannot be undone."
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    >
      <p className="text-center font-semibold text-destructive">{formatBulkDeleteMessage(ids.length, "task", "tasks")}</p>
    </DeleteConfirmationModal>
  );
}
