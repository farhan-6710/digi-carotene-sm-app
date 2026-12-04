import { LeadDialogFields } from "@/features/crm/components/LeadDialogFields";
import type { LeadDialogProps } from "@/features/crm/types/components";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function LeadDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  onSave,
  ...fieldProps
}: LeadDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !isSaving && onOpenChange(next)}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>{isEditing ? "Edit Lead" : "Create Lead"}</DialogTitle>
          <DialogDescription>
            Fields marked * are required. Open leads always need a next follow-up.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-1 pr-1">
          <LeadDialogFields {...fieldProps} isEditing={isEditing} disabled={isSaving} />
        </div>

        <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
          <DialogClose asChild>
            <Button variant="outline" disabled={isSaving}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={() => void onSave()} disabled={isSaving || !fieldProps.values.name.trim()}>
            {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Create Lead"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
