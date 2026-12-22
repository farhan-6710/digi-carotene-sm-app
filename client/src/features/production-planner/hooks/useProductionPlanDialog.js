import { useCallback } from "react";

import {
  emptyProductionPlanFormValues,
  planToFormValues,
  toPlanInput,
  validateProductionPlanForm,
} from "@/features/production-planner/utils/productionPlanFormUtils";
import {
  createProductionPlan,
  deleteProductionPlan,
  updateProductionPlan,
} from "@/services/production/productionPlansService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";
import { showToast } from "@/shared/utils/showToast";

export function useProductionPlanDialog({ reload, setError }) {
  const form = useFormDialogState({
    emptyValues: emptyProductionPlanFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save production plan.",
    deleteErrorMessage: "Failed to delete production plan.",
  });
  const { values, setValues, editingId, runSave, runRemove, openAdd, openEdit } = form;

  const savePlan = useCallback(async () => {
    const validationError = validateProductionPlanForm(values);
    if (validationError) {
      setError(validationError);
      showToast("error", validationError);
      return;
    }
    await runSave(async () => {
      const input = toPlanInput(values);
      if (editingId) {
        await updateProductionPlan(editingId, input);
        return `Production plan "${input.planName}" updated successfully.`;
      }
      await createProductionPlan(input);
      return `Production plan "${input.planName}" added successfully.`;
    });
  }, [editingId, runSave, setError, values]);

  const removePlan = useCallback(async () => {
    const planName = values.planName.trim();
    await runRemove(async (planId) => {
      await deleteProductionPlan(planId);
      return `Production plan "${planName}" deleted successfully.`;
    });
  }, [runRemove, values.planName]);

  return {
    openAddDialog: useCallback(() => openAdd(), [openAdd]),
    openEditDialog: useCallback((plan) => openEdit(plan.id, planToFormValues(plan)), [openEdit]),
    dialog: {
      open: form.isOpen,
      onOpenChange: form.handleOpenChange,
      isEditing: editingId !== null,
      isSaving: form.isSaving,
      values,
      onFieldChange: (field, value) =>
        setValues((current) => ({ ...current, [field]: value })),
      onSave: savePlan,
      onDelete: editingId ? removePlan : undefined,
    },
  };
}
