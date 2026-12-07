import { useState } from "react";

import { LeadOutcomePicker } from "@/features/crm/components/LeadOutcomePicker";
import type { LeadOutcomeDialogProps } from "@/features/crm/types/formComponents";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** Closing an activity or follow-up always records an outcome (E4-S1, E4-S3). */
export function LeadOutcomeDialog({ open, title, isSaving = false, onCancel, onSubmit }: LeadOutcomeDialogProps) {
  const [outcome, setOutcome] = useState<LeadOutcome | null>(null);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !isSaving && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>How did it go? An outcome is required to close it.</DialogDescription>
        </DialogHeader>
        <LeadOutcomePicker value={outcome} onChange={setOutcome} disabled={isSaving} />
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSaving || !outcome}
            onClick={() => {
              if (!outcome) return;
              void onSubmit(outcome);
              setOutcome(null);
            }}
          >
            {isSaving ? "Saving..." : "Close with outcome"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
