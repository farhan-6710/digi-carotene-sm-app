import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createPlanContent, deletePlanContent, updatePlanContent } from "@/services/production-plans/planContentsService";
import { toContentCopy } from "@/utils/production-plans/contentFormUtils";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Saves, duplicates and deletes the contents of a plan, for the cards and for the large preview.
// They wait until the plan is loaded again. When one fails, the card gets the error too and restores its form
export function usePlanContentActions({ planId, isDraftId, discardDraft }) {
  const queryClient = useQueryClient();
  const onError = (error) => showToast("error", error.message);

  // Change content, or add the new one
  const saveMutation = useMutation({
    mutationFn: ({ content, data }) =>
      isDraftId(content.id) ? createPlanContent(planId, data) : updatePlanContent(content.id, data),
    onSuccess: (saved, { content }) => {
      const isNew = isDraftId(content.id);
      showToast("success", `"${saved.item_name}" ${isNew ? "added" : "updated"} successfully.`);
      if (isNew) discardDraft();
      return refreshProductionPlans(queryClient);
    },
    onError,
  });

  // Add a copy of content
  const duplicateMutation = useMutation({
    mutationFn: (content) => createPlanContent(planId, toContentCopy(content)),
    onSuccess: (saved) => {
      showToast("success", `"${saved.item_name}" created.`);
      return refreshProductionPlans(queryClient);
    },
    onError,
  });

  // Delete content
  const deleteMutation = useMutation({
    mutationFn: (contentId) => deletePlanContent(contentId),
    onSuccess: () => {
      showToast("success", "Content deleted successfully.");
      return refreshProductionPlans(queryClient);
    },
    onError,
  });

  return {
    saveContent: (content, data) => saveMutation.mutateAsync({ content, data }),
    duplicateContent: duplicateMutation.mutateAsync,
    deleteContent: deleteMutation.mutateAsync,
  };
}
