import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";

export function TaskDialogFooterBar({
  isEditing,
  isSaving,
  canSave,
  showDelete,
  onDeleteClick,
  onSave,
}) {
  return (
    <DialogFooter className="shrink-0 gap-2 sm:justify-between">
      {isEditing && showDelete ? (
        <Button
          type="button"
          variant="destructive-outline"
          disabled={isSaving}
          onClick={onDeleteClick}
        >
          Delete
        </Button>
      ) : (
        <span />
      )}
      <div className="flex gap-2">
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="button" disabled={isSaving || !canSave} onClick={onSave}>
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </DialogFooter>
  );
}
