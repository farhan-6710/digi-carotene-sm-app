import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// Saves the title or priority of an open task at once, with "Undo". One for the whole task, so two changes never save at
// the same time. saving: the new values while they save, to show them already. After a failure the old ones are back
export function useQuickTaskEdit(task) {
  const queryClient = useQueryClient();

  // Save the change using the tasks API. previous: what "Undo" puts back
  const saveMutation = useMutation({
    mutationFn: ({ changes }) => updateTask(task.id, changes),
    onSuccess: async (_answer, { previous }) => {
      await refreshTasks(queryClient);
      if (!previous) return;
      const undo = { label: "Undo", onClick: () => saveMutation.mutate({ changes: previous }) };
      showToast("success", "Saved.", { action: undo });
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return {
    isSaving,
    saving: isSaving ? saveMutation.variables.changes : {},
    // With the version, a task that someone else changed is left alone
    save: (changes, previous) => saveMutation.mutate({ changes: { ...changes, version: task.version }, previous }),
  };
}
