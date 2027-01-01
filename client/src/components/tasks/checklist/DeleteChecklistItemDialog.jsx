import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteChecklistItem } from "@/services/tasks/taskChecklistService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a checklist item. item: null keeps it closed
export function DeleteChecklistItemDialog({ item, taskId, onClose }) {
  const queryClient = useQueryClient();

  // Delete the item, then load the checklist again
  const deleteMutation = useMutation({
    mutationFn: () => deleteChecklistItem(item.id),
    onSuccess: () => {
      showToast("success", "Item deleted.");
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_CHECKLIST(taskId) });
    },
    onError: (error) => showToast("error", error.message),
    onSettled: onClose,
  });

  return (
    <DeleteConfirmationModal
      open={item !== null}
      onOpenChange={onClose}
      title="Delete this item?"
      description={`"${item?.title ?? ""}" will be removed from the checklist.`}
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
