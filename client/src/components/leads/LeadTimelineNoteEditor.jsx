import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { updateLeadNote } from "@/services/leads/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Changes the text of a note inside the timeline
export function LeadTimelineNoteEditor({ noteId, initial, onDone }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState(initial);

  // Save the note using the lead notes API
  const noteMutation = useMutation({
    mutationFn: () => updateLeadNote(noteId, body),
    onSuccess: () => {
      showToast("success", "Note updated.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onDone();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = noteMutation.isPending;

  return (
    <div className="space-y-2">
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        disabled={isSaving}
        aria-label="Edit note"
        className={cn(formFieldClassName, "mt-0 min-h-20 resize-none")}
      />
      <div className="flex gap-2">
        <Button size="sm" disabled={isSaving || !body.trim()} onClick={() => noteMutation.mutate()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Save
        </Button>
        <Button size="sm" variant="outline" disabled={isSaving} onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
