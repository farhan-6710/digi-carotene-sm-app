import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// Saves one field of a task or subtask at once, and offers to undo it. reload: loads the open task again
export function useTaskFieldSave({ id, version, reload }) {
  const queryClient = useQueryClient();

  // Save the field using the tasks API
  const saveMutation = useMutation({
    mutationFn: (changes) => updateTask(id, changes),
    onSuccess: () => Promise.all([refreshTasks(queryClient), reload()]),
    onError: (error) => showToast("error", error.message),
  });

  // Done when the task is loaded again. A failure has shown its message already
  return async (changes, previous) => {
    const isSaved = await saveMutation.mutateAsync({ ...changes, version }).then(() => true, () => false);
    if (!isSaved) return;
    showToast("success", "Saved.", { action: { label: "Undo", onClick: () => saveMutation.mutate(previous) } });
  };
}
