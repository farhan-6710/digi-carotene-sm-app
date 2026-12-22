import { useState } from "react";

import { LeadOutcomePicker } from "@/components/crm/LeadOutcomePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function LeadLogCallDialog({ prompt, isSaving = false, onSkip, onLog }) {
  const [outcome, setOutcome] = useState(null);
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
