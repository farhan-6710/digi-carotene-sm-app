import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sortByIds } from "@/utils/shared/listOrder";
import { showToast } from "@/utils/shared/showToast";

// Saves the order of a SortableList. The new order shows at once, and goes back when saving fails.
// saveIds: the service function, which gets the ids in their new order. queryKey: the data that holds the items
export function useSaveOrder({ items, saveIds, queryKey }) {
  const queryClient = useQueryClient();

  const orderMutation = useMutation({
    mutationFn: (ids) => saveIds(ids),
    onSuccess: () => {
      showToast("success", "Order saved.");
      // Wait for the saved order, so the next move starts from it
      return queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => showToast("error", error.message),
  });

  return {
    sortedItems: orderMutation.isPending ? sortByIds(items, orderMutation.variables) : items,
    isSavingOrder: orderMutation.isPending,
    saveOrder: (newItems) => orderMutation.mutate(newItems.map((item) => item.id)),
  };
}
