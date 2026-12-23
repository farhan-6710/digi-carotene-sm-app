import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";

// The delete, cancel and save buttons of the task and subtask forms
export function TaskFormFooter({
  isEditing,
  isSaving,
  canSave,
  onDeleteClick,
  onSave,
}) {
  return (
    <DialogFooter className="shrink-0 gap-2 sm:justify-between">
      {isEditing ? (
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
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </DialogFooter>
  );
}
