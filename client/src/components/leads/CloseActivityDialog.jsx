import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateLeadActivityStatus } from "@/services/crm/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before marking a call, meeting, task or follow-up as done. It is open while there is an activity:
// { kind, id, label }
export function CloseActivityDialog({ activity, onClose }) {
  const queryClient = useQueryClient();

  // Mark it as done using the lead activities API
  const closeMutation = useMutation({
    mutationFn: () => updateLeadActivityStatus(activity.kind, activity.id),
    onSuccess: () => {
      showToast("success", `${activity.label} done.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmDialog
      open={activity !== null}
      onOpenChange={onClose}
      title={`Mark ${activity?.label.toLowerCase() ?? "it"} as done?`}
      description="It stays in the timeline of the lead."
      confirmLabel="Mark as done"
      loading={closeMutation.isPending}
      onConfirm={() => closeMutation.mutate()}
    />
  );
}
