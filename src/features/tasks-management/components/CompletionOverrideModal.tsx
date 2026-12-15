import type { CompletionOverrideModalProps } from "@/features/tasks-management/types/transitions";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui/dialog";

/** Shown when open blockers or subtasks stopped a completion; offers the overrides this person may use. */
export function CompletionOverrideModal({ blocked, isSaving, onOverride, onBlockedClose }: CompletionOverrideModalProps) {
  return (
    <Dialog open={Boolean(blocked)} onOpenChange={(open) => (open || isSaving ? undefined : onBlockedClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Open items</DialogTitle>
          <DialogDescription>{blocked?.message}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onBlockedClose}>
            Cancel
          </Button>
          {blocked?.options.includes("leave_open") ? (
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => void onOverride("leave_open")}>
              Leave them open
            </Button>
          ) : null}
          {blocked?.options.includes("complete_anyway") ? (
            <Button type="button" disabled={isSaving} onClick={() => void onOverride("complete_anyway")}>
              Complete anyway
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
