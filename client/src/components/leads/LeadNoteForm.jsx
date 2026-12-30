import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { createLeadNote } from "@/services/leads/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Adds a note to a lead. The field grows with the text
export function LeadNoteForm({ leadId }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");

  // Save the note using the leads API
  const noteMutation = useMutation({
    mutationFn: () => createLeadNote(leadId, body),
    onSuccess: () => {
      showToast("success", "Note added.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      setBody("");
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = noteMutation.isPending;
  const canSave = !isSaving && body.trim() !== "";

  return (
    <div className="flex items-end gap-2">
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canSave) noteMutation.mutate();
        }}
        placeholder="Write a note"
        rows={1}
        disabled={isSaving}
        aria-label="Note"
        title="Ctrl / ⌘ + Enter to save"
        className={cn(formFieldClassName, "mt-0 field-sizing-content max-h-60 min-w-0 flex-1 resize-none")}
      />
      <Button type="button" variant="outline" disabled={!canSave} onClick={() => noteMutation.mutate()}>
        {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Add note
      </Button>
    </div>
  );
}
