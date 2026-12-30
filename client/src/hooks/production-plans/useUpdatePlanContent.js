import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePlanContent } from "@/services/production-plans/planContentsService";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Saves an answer or "shoot completed" of a content, and is busy until the plan is loaded again.
// mutate({ data, message }). data has only what changes, because each person may change only their own part
export function useUpdatePlanContent(contentId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data }) => updatePlanContent(contentId, data),
    onSuccess: (_saved, { message }) => {
      showToast("success", message);
      return refreshProductionPlans(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });
}
