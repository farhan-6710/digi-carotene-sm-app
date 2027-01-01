import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleCheck } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateLeadActivityStatus } from "@/services/leads/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before marking a call, meeting, task or follow-up as done, and for a meeting what came out of it.
// It is open while there is an activity: { kind, id, label, result }
export function CloseActivityDialog({ activity, onClose }) {
  const queryClient = useQueryClient();
  const [typedResult, setTypedResult] = useState(null); // null until the user types
  const isMeeting = activity?.kind === "meeting";
  const result = typedResult ?? activity?.result ?? "";

  const close = () => {
    setTypedResult(null);
    onClose();
  };

  // Mark it as done using the lead activities API
  const closeMutation = useMutation({
    mutationFn: () => updateLeadActivityStatus(activity.kind, activity.id, isMeeting ? result : undefined),
    onSuccess: () => {
      showToast("success", `${activity.label} done.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      close();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open={activity !== null}
      onOpenChange={close}
      icon={CircleCheck}
      type="success"
      title={isMeeting ? "Meeting result" : `Mark ${activity?.label.toLowerCase() ?? "it"} as done?`}
      description={
        isMeeting ? "Write down what came out of it. You find it again in the timeline of the lead." : "You find it again in the timeline of the lead."
      }
      confirmLabel="Mark as done"
      loading={closeMutation.isPending}
      onConfirm={() => closeMutation.mutate()}
    >
      {isMeeting ? (
        <label className={FIELD_LABEL_CLASS}>
          Result
          <textarea
            value={result}
            onChange={(event) => setTypedResult(event.target.value)}
            placeholder="What did they decide? What did you promise?"
            rows={3}
            disabled={closeMutation.isPending}
            className={formFieldClassName}
          />
        </label>
      ) : null}
    </ConfirmationModal>
  );
}
