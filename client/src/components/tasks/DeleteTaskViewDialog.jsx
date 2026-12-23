import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTaskSavedView } from "@/services/tasks/taskSavedViewsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a saved view. It is open while there is a view
export function DeleteTaskViewDialog({ view, onClose }) {
  const queryClient = useQueryClient();

  // Delete the view using the task saved views API
  const deleteMutation = useMutation({
    mutationFn: () => deleteTaskSavedView(view.id),
    onSuccess: () => {
      showToast("success", `View "${view.name}" deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_SAVED_VIEWS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open={view !== null}
      onOpenChange={onClose}
      title="Delete saved view?"
      description={`"${view?.name ?? ""}" will be removed${view?.shared ? " for everyone it was shared with" : ""}.`}
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
