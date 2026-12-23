import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadOutcomePicker } from "@/components/leads/LeadOutcomePicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FIRST_CONTACT_MINUTES } from "@/constants/crm/today";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { createLeadCall } from "@/services/crm/leadActivitiesService";
import { showToast } from "@/utils/shared/showToast";

// Saves the first call with a new lead, then opens the lead. Show it only while it is open, so it starts empty
export function LogFirstContactDialog({ lead, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const [outcome, setOutcome] = useState(null);
  const [note, setNote] = useState("");

  // Save the call using the leads API
  const callMutation = useMutation({
    mutationFn: () =>
      createLeadCall(lead.id, {
        outcome,
        note,
        duration_minutes: FIRST_CONTACT_MINUTES,
        owner_id: lead.owner_id ?? teamMemberId,
      }),
    onSuccess: () => {
      showToast("success", "Call logged.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
      navigate(buildLeadDetailPath(lead.id));
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = callMutation.isPending;

  return (
    <Dialog open onOpenChange={() => !isSaving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log first contact?</DialogTitle>
          <DialogDescription>Save the call or WhatsApp so this lead leaves New.</DialogDescription>
        </DialogHeader>
        <LeadOutcomePicker value={outcome} onChange={setOutcome} disabled={isSaving} />
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Notes (optional)"
          aria-label="Call notes"
          disabled={isSaving}
          className={cn(formFieldClassName, "min-h-20 resize-none")}
        />
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
            Skip
          </Button>
          <Button type="button" disabled={isSaving || !outcome} onClick={() => callMutation.mutate()}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Log call
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
