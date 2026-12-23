import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { deleteProductionPlan } from "@/services/production-plans/productionPlansService";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a production plan
export function DeleteProductionPlanDialog({ plan, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the plan, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteProductionPlan(plan.id),
    onSuccess: () => {
      showToast("success", `"${plan.plan_name}" deleted.`);
      void refreshProductionPlans(queryClient);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete production plan?"
      description="This permanently deletes the plan and all of its contents."
      confirmLabel="Delete plan"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
