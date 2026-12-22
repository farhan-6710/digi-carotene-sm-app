import { useState } from "react";

import { DeleteProductionPlanDialog } from "@/components/production-plans/DeleteProductionPlanDialog";
import { ProductionPlanForm } from "@/components/production-plans/ProductionPlanForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Adds or edits a production plan. plan: null adds a new one. onDeleted: runs after a delete, such as to leave the page
export function ProductionPlanFormDialog({ plan, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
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
