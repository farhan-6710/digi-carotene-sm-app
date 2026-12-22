import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { completeLeadActivity } from "@/services/crm/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before marking a call, meeting, task or follow-up as done. It is open while there is an activity:
// { kind, id, label }
export function CloseActivityDialog({ activity, onClose }) {
  const queryClient = useQueryClient();

  // Mark it as done using the lead activities API
  const closeMutation = useMutation({
    mutationFn: () => completeLeadActivity(activity.kind, activity.id),
    onSuccess: () => {
      showToast("success", `${activity.label} closed.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open={activity !== null}
      onOpenChange={onClose}
      title={`Close ${activity?.label.toLowerCase() ?? "activity"}?`}
      description="Mark this as done. You can still add a note on the lead afterward."
      confirmLabel={closeMutation.isPending ? "Saving..." : "Proceed"}
      loading={closeMutation.isPending}
      onConfirm={() => closeMutation.mutate()}
    />
  );
}
