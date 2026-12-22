import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";

// Delete, Cancel and Save under the form of a development or other project. onDelete: only when editing
export function ProjectFormFooter({
  isSaving,
  canSave,
  onSave,
  onDelete,
}) {
  return (
    <DialogFooter className="shrink-0 gap-2 sm:justify-between">
      {onDelete ? (
        <Button
          type="button"
          variant="destructive-outline"
          disabled={isSaving}
          onClick={onDelete}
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
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </DialogFooter>
  );
}
