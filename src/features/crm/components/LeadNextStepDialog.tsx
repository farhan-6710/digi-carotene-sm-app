import { useState } from "react";

import { LeadFollowUpPicker } from "@/features/crm/components/LeadFollowUpPicker";
import type { LeadNextStepDialogProps } from "@/features/crm/types/formComponents";
import type { IstDateTime } from "@/features/crm/types/timelineTypes";
import { quickPickValue } from "@/features/crm/utils/leadFollowUpPickUtils";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** Open leads can't be left without a next step (E4-S1), so this has no Cancel. */
export function LeadNextStepDialog({
  open,
  title = "Schedule the next follow-up",
  isSaving = false,
  onCancel,
  onSave,
}: LeadNextStepDialogProps) {
  const [value, setValue] = useState<IstDateTime | null>(() => quickPickValue("tomorrow"));

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel?.()}>
      <DialogContent
        className="sm:max-w-md"
        showCloseButton={Boolean(onCancel)}
        onEscapeKeyDown={(event) => !onCancel && event.preventDefault()}
        onInteractOutside={(event) => !onCancel && event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>This lead is still open and has no follow-up left.</DialogDescription>
        </DialogHeader>
        <LeadFollowUpPicker value={value} onChange={setValue} disabled={isSaving} />
        <DialogFooter>
          {onCancel ? (
            <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button type="button" disabled={isSaving || !value?.date} onClick={() => value && void onSave(value)}>
            {isSaving ? "Saving..." : "Save follow-up"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
