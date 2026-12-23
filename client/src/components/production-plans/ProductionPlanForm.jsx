import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProductionPlanFormFields } from "@/components/production-plans/ProductionPlanFormFields";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { createProductionPlan, updateProductionPlan } from "@/services/production-plans/productionPlansService";
import { hasRequiredPlanFields, toPlanData, toPlanForm } from "@/utils/production-plans/productionPlanFormUtils";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside ProductionPlanFormDialog. plan: null adds a new one
export function ProductionPlanForm({ plan, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toPlanForm(plan));

  // Update the plan, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const data = toPlanData(form);
      return plan ? updateProductionPlan(plan.id, data) : createProductionPlan(data);
    },
    onSuccess: () => {
      showToast(
        "success",
        `Production plan "${form.planName.trim()}" ${plan ? "updated" : "added"} successfully.`,
      );
      void refreshProductionPlans(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{plan ? "Edit Production Plan" : "Add Production Plan"}</DialogTitle>
        <DialogDescription>
          Set the client, assignees, schedule, and deliverable targets. Add individual content from the plan page.
        </DialogDescription>
      </DialogHeader>

      <ProductionPlanFormFields
        form={form}
        onFieldChange={(field, value) => setForm((current) => ({ ...current, [field]: value }))}
        disabled={isSaving}
      />

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        {plan ? (
          <Button variant="destructive-outline" onClick={onDelete} className="mr-auto" disabled={isSaving}>
            Delete Plan
          </Button>
        ) : null}
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={!hasRequiredPlanFields(form) || isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : plan ? "Save Changes" : "Add Plan"}
        </Button>
      </DialogFooter>
    </>
  );
}
