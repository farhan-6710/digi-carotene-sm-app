import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteLeadActivity, deleteLeadNote } from "@/services/crm/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a note or an activity from the timeline. It is open while there is an entry
export function DeleteTimelineEntryDialog({ entry, onClose }) {
  const queryClient = useQueryClient();

  // Delete the entry using the lead notes API or the lead activities API
  const deleteMutation = useMutation({
    mutationFn: () =>
      entry.kind === "note" ? deleteLeadNote(entry.refId) : deleteLeadActivity(entry.kind, entry.refId),
    onSuccess: () => {
      // "Call · Intro" becomes "Call deleted."
      showToast("success", `${entry.title.split(" · ")[0]} deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open={entry !== null}
      onOpenChange={onClose}
      title="Delete this entry?"
      description="It will be removed from the lead's timeline. This cannot be undone."
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
