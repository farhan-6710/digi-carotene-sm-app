import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteLeadSavedView } from "@/services/leads/leadSavedViewsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a saved view. It is open while there is a view
export function DeleteLeadViewDialog({ view, onClose }) {
  const queryClient = useQueryClient();

  // Delete the view using the saved views API
  const deleteMutation = useMutation({
    mutationFn: () => deleteLeadSavedView(view.id),
    onSuccess: () => {
      showToast("success", `View "${view.name}" deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEAD_SAVED_VIEWS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmDialog
      open={view !== null}
      onOpenChange={onClose}
      title="Delete saved view?"
      description={`"${view?.name ?? ""}" will be removed from your views.`}
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
