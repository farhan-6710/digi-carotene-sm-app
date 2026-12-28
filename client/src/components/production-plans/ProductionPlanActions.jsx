import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { DeleteProductionPlanDialog } from "@/components/production-plans/DeleteProductionPlanDialog";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/shared/usePermission";

// The buttons at the top of a production plan: edit, the link for a guest, and Delete.
// On a phone they are only icons beside the title
export function ProductionPlanActions({ plan, shareButton, onEdit, onDeleted }) {
  const { can } = usePermission();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <PermissionButton permission="productionPlans.update" record={plan} type="button" variant="outline" onClick={onEdit}>
        <Pencil aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Edit</span>
      </PermissionButton>
      {shareButton}
      {can("productionPlans.delete", plan) ? (
        <Button type="button" variant="outline" className="text-destructive" aria-label="Delete plan" onClick={() => setIsDeleteOpen(true)}>
          <Trash2 aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Delete</span>
        </Button>
      ) : null}
      <DeleteProductionPlanDialog
        plan={plan}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  );
}
