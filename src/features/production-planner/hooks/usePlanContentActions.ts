import { useCallback } from "react";

import type { UsePlanContentActionsOptions } from "@/features/production-planner/types/hooks";
import type { ProductionPlanContentSavePayload } from "@/features/production-planner/types/contentActions";
import type { ProductionPlanContent } from "@/features/production-planner/types/types";
import { toDuplicateContentInput } from "@/features/production-planner/utils/contentFormUtils";
import {
  createProductionPlanItem,
  deleteProductionPlanItem,
  updateProductionPlanItem,
} from "@/services/production/productionPlanItemsService";
import { showToast } from "@/shared/utils/showToast";

/** Save, duplicate and delete plan content. Errors are shown and rethrown so the card can restore itself. */
export function usePlanContentActions(options: UsePlanContentActionsOptions) {
  const { planId, isDraftId, discardDraft, reload, setError } = options;

  const attempt = useCallback(
    async (task: () => Promise<string>, fallback: string) => {
      try {
        showToast("success", await task());
        await reload();
      } catch (err) {
        const message = err instanceof Error ? err.message : fallback;
        setError(message);
        showToast("error", message);
        throw err;
      }
    },
    [reload, setError],
  );

  const saveContent = useCallback(
    (id: string, payload: ProductionPlanContentSavePayload) =>
      attempt(async () => {
        if (!isDraftId(id)) {
          await updateProductionPlanItem(id, payload);
          return `"${payload.itemName}" updated successfully.`;
        }
        await createProductionPlanItem({ productionPlanId: planId, ...payload });
        discardDraft();
        return `"${payload.itemName}" added successfully.`;
      }, "Failed to save content."),
    [attempt, discardDraft, isDraftId, planId],
  );

  const duplicateContent = useCallback(
    (content: ProductionPlanContent) =>
      attempt(async () => {
        const input = toDuplicateContentInput(content, planId);
        await createProductionPlanItem(input);
        return `"${input.itemName}" created.`;
      }, "Failed to duplicate content."),
    [attempt, planId],
  );

  const deleteContent = useCallback(
    async (id: string) => {
      if (isDraftId(id)) return discardDraft();
      await attempt(async () => {
        await deleteProductionPlanItem(id);
        return "Content deleted successfully.";
      }, "Failed to delete content.");
    },
    [attempt, discardDraft, isDraftId],
  );

  return { saveContent, duplicateContent, deleteContent };
}
