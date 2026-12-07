import { useCallback } from "react";

import { LEARNING_NEW_BEST_DISMISS_DAYS } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type { BenchmarkActionsOptions } from "@/features/growth-and-analytics/types/learningHooks";
import { showToast } from "@/shared/utils/showToast";

/**
 * Save / approve / reject / dismiss-new-best for a learning benchmark.
 * Campaign and ad set learning pass their own services; toasts and reload order are shared.
 */
export function useBenchmarkActions({
  benchmarks,
  reload,
  requireApproval,
  closeDrawer,
  approvedBy,
  approve,
  reject,
  dismissNewBestFlag,
}: BenchmarkActionsOptions) {
  const runSave = useCallback(
    async (save: () => Promise<unknown>) => {
      try {
        await save();
        showToast(
          "success",
          requireApproval
            ? "Benchmark submitted for approval."
            : "Benchmark saved.",
        );
        closeDrawer();
        reload();
      } catch (error) {
        showToast(
          "error",
          error instanceof Error ? error.message : "Failed to save benchmark.",
        );
      }
    },
    [closeDrawer, reload, requireApproval],
  );

  const approvePending = async () => {
    if (!benchmarks.pending) return;
    try {
      await approve(benchmarks.pending.id, approvedBy);
      showToast("success", "Benchmark approved.");
      reload();
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Failed to approve.",
      );
    }
  };

  const rejectPending = async () => {
    if (!benchmarks.pending) return;
    try {
      await reject(benchmarks.pending.id);
      showToast("info", "Benchmark rejected.");
      reload();
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Failed to reject.",
      );
    }
  };

  const dismissNewBest = async () => {
    if (!benchmarks.active) return;
    const until = new Date();
    until.setUTCDate(until.getUTCDate() + LEARNING_NEW_BEST_DISMISS_DAYS);
    try {
      await dismissNewBestFlag(
        benchmarks.active.id,
        until.toISOString().slice(0, 10),
      );
      showToast("info", "New best dismissed for 14 days.");
      reload();
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Failed to dismiss.",
      );
    }
  };

  return { runSave, approvePending, rejectPending, dismissNewBest };
}
