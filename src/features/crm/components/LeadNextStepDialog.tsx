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

/** Pick when to follow up next, with an optional note. Mount it only while open, so it starts from `initial` each time. */
export function LeadNextStepDialog({
  open,
  title = "Schedule the next follow-up",
  description = "Pick when to contact this lead next.",
  initial,
  isSaving = false,
  onCancel,
  onSave,
}: LeadNextStepDialogProps) {
  const [value, setValue] = useState<IstDateTime | null>(() => initial ?? quickPickValue("tomorrow"));
  const [note, setNote] = useState(initial?.note ?? "");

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
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <LeadFollowUpPicker value={value} onChange={setValue} note={note} onNoteChange={setNote} disabled={isSaving} />
        <DialogFooter>
          {onCancel ? (
            <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button type="button" disabled={isSaving || !value?.date} onClick={() => value && void onSave({ date: value.date, time: value.time, note })}>
            {isSaving ? "Saving..." : "Save follow-up"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
