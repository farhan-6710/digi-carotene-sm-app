import { useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Open blockers or subtasks stopped the completion. Offers only the ways on that this person may use
export function OpenItemsDialog({ message, overrides, isSaving, onOverride, onClose }) {
  const [chosen, setChosen] = useState("");

  function choose(override) {
    setChosen(override);
    onOverride(override);
  }

  const spinnerFor = (override) =>
    isSaving && chosen === override ? <LoadingSpinner size="sm" className="text-current" /> : null;

  return (
    <Dialog open onOpenChange={() => !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Open items</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
            Cancel
          </Button>
          {overrides.includes("leave_open") ? (
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => choose("leave_open")}>
              {spinnerFor("leave_open")}
              Leave them open
            </Button>
          ) : null}
          {overrides.includes("complete_anyway") ? (
            <Button type="button" disabled={isSaving} onClick={() => choose("complete_anyway")}>
              {spinnerFor("complete_anyway")}
              Complete anyway
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
