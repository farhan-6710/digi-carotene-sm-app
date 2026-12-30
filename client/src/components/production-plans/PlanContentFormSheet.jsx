import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PlanContentFormFields } from "@/components/production-plans/PlanContentFormFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { createPlanContent, updatePlanContent } from "@/services/production-plans/planContentsService";
import { toContentData, toContentForm } from "@/utils/production-plans/planContentForm";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a content of a plan. content: null adds a new one
export function PlanContentFormSheet({ plan, content, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toContentForm(content));
  const [form, setForm] = useState(savedForm);

  // Change the content, or add the new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => {
      const data = toContentData(form);
      return content ? updatePlanContent(content.id, data) : createPlanContent(plan.id, data);
    },
    onSuccess: async (saved) => {
      showToast("success", `"${saved.item_name}" ${content ? "saved" : "added"}.`);
      await refreshProductionPlans(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <FormSheet
      title={content ? "Edit content" : "Add content"}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={saveMutation.isPending}
      canSave={form.itemName.trim() !== ""}
      saveLabel={content ? "Save" : "Add content"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <PlanContentFormFields
        plan={plan}
        form={form}
        onFieldChange={(field, value) => setForm((current) => ({ ...current, [field]: value }))}
        disabled={saveMutation.isPending}
      />
    </FormSheet>
  );
}
