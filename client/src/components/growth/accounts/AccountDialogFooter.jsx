import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";

// The Remove, Cancel and Save buttons of both account dialogs
export function AccountDialogFooter({ isEditing, isSaving, canSave, onRemove, onSave }) {
  return (
    <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
      {isEditing ? (
        <Button variant="destructive-outline" onClick={onRemove} className="mr-auto" disabled={isSaving}>
          Remove Account
        </Button>
      ) : null}
      <DialogClose asChild>
        <Button variant="outline" disabled={isSaving}>
          Cancel
        </Button>
      </DialogClose>
      <Button onClick={onSave} disabled={!canSave || isSaving} className="rounded-full">
        {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
        {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Connect Account"}
      </Button>
    </DialogFooter>
  );
}
