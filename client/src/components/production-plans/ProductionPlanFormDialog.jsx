import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";

import { DeleteProductionPlanDialog } from "@/components/production-plans/DeleteProductionPlanDialog";
import { ProductionPlanForm } from "@/components/production-plans/ProductionPlanForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Adds or edits a production plan. plan: null adds a new one. onDeleted: runs after a delete, such as to leave the page
export function ProductionPlanFormDialog({ plan, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another plan starts with a fresh form */}
          <ProductionPlanForm
            key={plan?.id ?? "new"}
            plan={plan}
            onClose={close}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {plan ? (
        <DeleteProductionPlanDialog
          plan={plan}
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onDeleted={() => {
            close();
            onDeleted?.();
          }}
        />
      ) : null}
    </>
  );
}
