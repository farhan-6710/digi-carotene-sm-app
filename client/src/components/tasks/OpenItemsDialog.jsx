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
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => onOverride("leave_open")}>
              Leave them open
            </Button>
          ) : null}
          {overrides.includes("complete_anyway") ? (
            <Button type="button" disabled={isSaving} onClick={() => onOverride("complete_anyway")}>
              Complete anyway
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
