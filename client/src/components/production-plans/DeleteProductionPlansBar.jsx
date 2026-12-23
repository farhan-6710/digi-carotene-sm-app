import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { deleteProductionPlansByIds } from "@/services/production-plans/productionPlansService";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// How many production plans are selected, with the buttons to clear or delete them
export function DeleteProductionPlansBar({ selectedIds, onClear }) {
  const queryClient = useQueryClient();

  // Delete the selected plans, then refresh every page that shows them
  const deleteMutation = useMutation({
    mutationFn: () => deleteProductionPlansByIds(selectedIds),
    onSuccess: () => {
      showToast("success", "Selected production plans deleted.");
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => void refreshProductionPlans(queryClient),
  });

  return (
    <BulkDeleteBar
      selectedCount={selectedIds.length}
      singularLabel="plan"
      pluralLabel="plans"
      isDeleting={deleteMutation.isPending}
      onClear={onClear}
      onConfirmDelete={() => deleteMutation.mutateAsync()}
    />
  );
}
