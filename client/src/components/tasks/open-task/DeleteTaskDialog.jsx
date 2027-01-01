import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { deleteTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// Asks before deleting a task or subtask
export function DeleteTaskDialog({ taskId, isSubtask = false, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();
  const name = isSubtask ? "subtask" : "task";

  // Delete the task, then refresh every list of tasks
  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(taskId),
    onSuccess: () => {
      showToast("success", isSubtask ? "Subtask deleted." : "Task deleted.");
      onDeleted();
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <DeleteConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${name}?`}
      description={`${isSubtask ? "" : "Its subtasks and comments are deleted too. "}This cannot be undone.`}
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
