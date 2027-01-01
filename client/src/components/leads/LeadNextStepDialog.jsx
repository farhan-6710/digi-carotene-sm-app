import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadFollowUpPicker } from "@/components/leads/LeadFollowUpPicker";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { quickPickValue } from "@/utils/leads/leadFollowUpDates";
import { showToast } from "@/utils/shared/showToast";

// Picks when to follow up next, with an optional note. saveFollowUp gets { date, time, note }.
// Show it only while it is open, so it starts from `initial` each time
export function LeadNextStepDialog({ title, initial, saveFollowUp, savedText, onClose }) {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(() => initial ?? quickPickValue("tomorrow"));
  const [note, setNote] = useState(initial?.note ?? "");

  // Save the follow-up using the function of the page
  const saveMutation = useMutation({
    mutationFn: () => saveFollowUp({ date: value.date, time: value.time, note }),
    onSuccess: () => {
      showToast("success", savedText);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <Modal
      open
      onOpenChange={() => !isSaving && onClose()}
      icon={CalendarClock}
      title={title}
      description="Pick when to contact this lead next."
      size="medium"
      footer={
        <>
          <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" disabled={isSaving || !value?.date} onClick={() => saveMutation.mutate()}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Save follow-up
          </Button>
        </>
      }
    >
      <LeadFollowUpPicker value={value} onChange={setValue} note={note} onNoteChange={setNote} disabled={isSaving} />
    </Modal>
  );
}
