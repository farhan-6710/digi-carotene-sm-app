import type { AccountDialogFooterProps } from "@/features/growth-and-analytics/types/accountComponents";
import { Button } from "@/shared/ui/button";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";

/** Remove / Cancel / Save buttons shared by the organic and ad account dialogs. */
export function AccountDialogFooter({
  isEditing,
  isSaving,
  canSave,
  canRemove,
  onRemove,
  onSave,
}: AccountDialogFooterProps) {
  return (
    <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
      {isEditing && canRemove ? (
        <Button
          variant="destructive-outline"
          onClick={onRemove}
          className="mr-auto"
          disabled={isSaving}
        >
          Remove Account
        </Button>
      ) : null}
      <DialogClose asChild>
        <Button variant="outline" disabled={isSaving}>
          Cancel
        </Button>
      </DialogClose>
      <Button
        onClick={onSave}
        disabled={!canSave || isSaving}
        className="rounded-full"
      >
        {isSaving
          ? "Saving..."
          : isEditing
            ? "Save Changes"
            : "Connect Account"}
      </Button>
    </DialogFooter>
  );
}
