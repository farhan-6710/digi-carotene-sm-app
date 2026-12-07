import type { LeadNudgeDialogProps } from "@/features/crm/types/formComponents";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** "Not interested" → offer Lost. N "No answer" in a row → offer Nurture or Lost. */
export function LeadNudgeDialog({
  open,
  kind,
  count,
  isSaving = false,
  onNurture,
  onLost,
  onDismiss,
}: LeadNudgeDialogProps) {
  const notInterested = kind === "not_interested";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !isSaving && onDismiss()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{notInterested ? "Move this lead to Lost?" : `${count} attempts with no response`}</DialogTitle>
          <DialogDescription>
            {notInterested
              ? "They said they are not interested. Close the lead as Lost, or keep it open."
              : `${count} attempts with no response — move to Nurture or Lost?`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onDismiss}>
            Keep as is
          </Button>
          {notInterested ? null : (
            <Button type="button" variant="secondary" disabled={isSaving} onClick={onNurture}>
              Move to Nurture
            </Button>
          )}
          <Button type="button" variant="destructive" disabled={isSaving} onClick={onLost}>
            Move to Lost
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
