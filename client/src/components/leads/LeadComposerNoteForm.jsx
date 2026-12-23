import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { createLeadNote } from "@/services/crm/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Adds a note to a lead
export function LeadComposerNoteForm({ leadId }) {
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
    <div className="space-y-3">
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canSave) noteMutation.mutate();
        }}
        placeholder="What happened? What did they ask for?"
        disabled={isSaving}
        aria-label="Note"
        className={cn(formFieldClassName, "min-h-20 resize-none")}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="hidden text-xs text-muted-foreground sm:block">Ctrl / ⌘ + Enter to save</p>
        <Button type="button" className="ml-auto" disabled={!canSave} onClick={() => noteMutation.mutate()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Add note
        </Button>
      </div>
    </div>
  );
}
