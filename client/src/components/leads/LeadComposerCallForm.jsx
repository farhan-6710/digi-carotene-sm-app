import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadOutcomePicker } from "@/components/leads/LeadOutcomePicker";
import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { cn } from "@/lib/utils";
import { createLeadCall } from "@/services/crm/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Saves a call that just happened, with its outcome
export function LeadComposerCallForm({ leadId, defaultOwnerId }) {
  const queryClient = useQueryClient();
  const { ownerOptions } = useCrmMembers();
  const [outcome, setOutcome] = useState(null);
  const [duration, setDuration] = useState("5");
  const [note, setNote] = useState("");
  const [ownerId, setOwnerId] = useState(defaultOwnerId);
  const minutes = Number(duration);

  // Save the call using the leads API
  const callMutation = useMutation({
    mutationFn: () =>
      createLeadCall(leadId, { outcome, duration_minutes: minutes, note, owner_id: ownerId || null }),
    onSuccess: () => {
      showToast("success", "Call logged.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      setOutcome(null);
      setNote("");
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = callMutation.isPending;

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Outcome *</span>
        <LeadOutcomePicker value={outcome} onChange={setOutcome} disabled={isSaving} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          Duration (minutes)
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            disabled={isSaving}
            className={formFieldClassName}
          />
        </label>
        <LeadSelectField label="Assignee" value={ownerId} onChange={setOwnerId} options={ownerOptions} disabled={isSaving} />
      </div>
      <label className="block text-xs font-semibold text-muted-foreground">
        Notes
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What was discussed?"
          disabled={isSaving}
          className={cn(formFieldClassName, "min-h-20 resize-none")}
        />
      </label>
      <div className="flex justify-end">
        <Button type="button" disabled={isSaving || !outcome || !(minutes > 0)} onClick={() => callMutation.mutate()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Log call
        </Button>
      </div>
    </div>
  );
}
