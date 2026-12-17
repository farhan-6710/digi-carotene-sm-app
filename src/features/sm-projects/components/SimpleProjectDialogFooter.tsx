import type { SimpleProjectDialogFooterProps } from "@/features/sm-projects/types/simpleProjectDialog";
import { Button } from "@/shared/ui/button";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";

/** Delete · Cancel · Save row for `SimpleProjectDialog`. */
export function SimpleProjectDialogFooter({
  isSaving,
  canSave,
  onSave,
  onRequestDelete,
}: SimpleProjectDialogFooterProps) {
  return (
    <DialogFooter className="shrink-0 gap-2 sm:justify-between">
      {onRequestDelete ? (
        <Button
          type="button"
          variant="destructive-outline"
          disabled={isSaving}
          onClick={onRequestDelete}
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
