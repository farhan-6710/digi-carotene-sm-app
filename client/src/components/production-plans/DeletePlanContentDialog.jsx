import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { deletePlanContent } from "@/services/production-plans/planContentsService";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a content of a plan
export function DeletePlanContentDialog({ content, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the content, then refresh every page that shows the plan
  const deleteMutation = useMutation({
    mutationFn: () => deletePlanContent(content.id),
    onSuccess: () => {
      showToast("success", `"${content.item_name}" deleted.`);
      void refreshProductionPlans(queryClient);
      onOpenChange(false);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete this content?"
      description={`"${content.item_name}" is removed from the plan.${
        content.moved_to_post_id ? " Its post stays." : ""
      } This can't be undone.`}
      confirmLabel="Delete content"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
