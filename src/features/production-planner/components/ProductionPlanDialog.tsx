import { ProductionPlanDialogFields } from "@/features/production-planner/components/ProductionPlanDialogFields";
import type { ProductionPlanDialogProps } from "@/features/production-planner/types/planDialog";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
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

export function ProductionPlanDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  onFieldChange,
  onSave,
  onDelete,
}: ProductionPlanDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);

  const canSave =
    values.clientId &&
    values.planName.trim().length > 0 &&
    values.shootDate &&
    values.managerId &&
    values.shootInchargeId;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEditing ? "Edit Production Plan" : "Add Production Plan"}
            </DialogTitle>
            <DialogDescription>
              Set the client, assignees, schedule, and deliverable targets.
              Add individual content from the plan page.
            </DialogDescription>
          </DialogHeader>

          <ProductionPlanDialogFields values={values} onFieldChange={onFieldChange} disabled={isSaving} />

          <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
            {isEditing && onDelete ? (
              <Button
                variant="destructive-outline"
                onClick={() => setIsConfirmOpen(true)}
                className="mr-auto"
                disabled={isSaving}
              >
                Delete Plan
              </Button>
            ) : null}
            <DialogClose asChild>
              <Button variant="outline" disabled={isSaving}>
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={onSave} disabled={!canSave || isSaving}>
              {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Add Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete production plan?"
        description="This permanently deletes the plan and all of its contents."
        confirmLabel="Delete plan"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          await onDelete?.();
          setIsConfirmOpen(false);
        }}
      />
    </>
  );
}
