import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { ProductionPlanDeliverableFields } from "@/components/production-plans/ProductionPlanDeliverableFields";
import { ProductionPlanMainFields } from "@/components/production-plans/ProductionPlanMainFields";
import { ProductionPlanTeamFields } from "@/components/production-plans/ProductionPlanTeamFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { createProductionPlan, updateProductionPlan } from "@/services/production-plans/productionPlansService";
import { hasRequiredPlanFields, toPlanData, toPlanForm } from "@/utils/production-plans/productionPlanFormUtils";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a production plan. plan: null adds a new one and then opens its page, to add the contents
export function ProductionPlanFormSheet({ plan, onClose }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [savedForm] = useState(() => toPlanForm(plan));
  const [form, setForm] = useState(savedForm);
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the plan, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => (plan ? updateProductionPlan(plan.id, toPlanData(form)) : createProductionPlan(toPlanData(form))),
    onSuccess: (saved) => {
      showToast("success", `"${form.planName.trim()}" ${plan ? "saved" : "added"}.`);
      void refreshProductionPlans(queryClient);
      onClose();
      if (!plan) navigate(buildProductionPlanDetailPath(saved.id));
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;
  const fieldProps = { plan, form, onFieldChange: changeField, disabled: isSaving };

  return (
    <FormSheet
      title={plan ? "Edit plan" : "Add production plan"}
      description={plan ? undefined : "Say what the shoot is for. You add the contents on the next page."}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={hasRequiredPlanFields(form)}
      saveLabel={plan ? "Save" : "Add plan"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <ProductionPlanMainFields {...fieldProps} />
      <ProductionPlanTeamFields {...fieldProps} />
      <ProductionPlanDeliverableFields {...fieldProps} />
    </FormSheet>
  );
}
