import { useState } from "react";

import { LeadOutcomePicker } from "@/features/crm/components/LeadOutcomePicker";
import type { LeadLogCallDialogProps } from "@/features/crm/types/timelineComponents";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function LeadLogCallDialog({ prompt, isSaving = false, onSkip, onLog }: LeadLogCallDialogProps) {
  const [outcome, setOutcome] = useState<LeadOutcome | null>(null);
  const [note, setNote] = useState("");

  const close = () => {
    setOutcome(null);
    setNote("");
    onSkip();
  };

  return (
    <Dialog open={prompt !== null} onOpenChange={(next) => !next && !isSaving && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{prompt?.title}</DialogTitle>
          <DialogDescription>{prompt?.description}</DialogDescription>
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
          <Button type="button" variant="outline" disabled={isSaving} onClick={close}>
            Skip
          </Button>
          <Button
            type="button"
            disabled={isSaving || !outcome}
            onClick={async () => {
              if (!outcome) return;
              await onLog(outcome, note);
              setOutcome(null);
              setNote("");
            }}
          >
            Log call
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
