import { LEARNING_NEW_BEST_DISMISS_DAYS } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type { BenchmarkActionsOptions } from "@/features/growth-and-analytics/types/learningHooks";
import type { SaveBenchmarkInput } from "@/features/growth-and-analytics/types/benchmarks";
import {
  approveBenchmark,
  dismissNewBest,
  rejectBenchmark,
  saveBenchmark,
} from "@/services/growth/benchmarkMutationsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Save, approve, reject and dismiss-new-best for a campaign or ad set benchmark, with toasts. */
export function useBenchmarkActions({ level, entityId, benchmarks, reload, userId }: BenchmarkActionsOptions) {
  /** True when the action worked. */
  const attempt = async (
    action: () => Promise<void>,
    done: { type: "success" | "info"; message: string },
    failure: string,
  ): Promise<boolean> => {
    try {
      await action();
      showToast(done.type, done.message);
      void reload();
      return true;
    } catch (error) {
      showToast("error", errorMessage(error, failure));
      return false;
    }
  };

  return {
    save: (input: SaveBenchmarkInput) =>
      attempt(
        () => saveBenchmark(level, entityId, input),
        { type: "success", message: input.requireApproval ? "Benchmark submitted for approval." : "Benchmark saved." },
        "Failed to save benchmark.",
      ),
    approvePending: async () => {
      const { pending } = benchmarks;
      if (!pending) return;
      await attempt(
        () => approveBenchmark(level, pending.id, userId),
        { type: "success", message: "Benchmark approved." },
        "Failed to approve.",
      );
    },
    rejectPending: async () => {
      const { pending } = benchmarks;
      if (!pending) return;
      await attempt(
        () => rejectBenchmark(level, pending.id),
        { type: "info", message: "Benchmark rejected." },
        "Failed to reject.",
      );
    },
    dismissNewBest: async () => {
      const { active } = benchmarks;
      if (!active) return;
      const until = new Date();
      until.setUTCDate(until.getUTCDate() + LEARNING_NEW_BEST_DISMISS_DAYS);
      await attempt(
        () => dismissNewBest(level, active.id, until.toISOString().slice(0, 10)),
        { type: "info", message: "New best dismissed for 14 days." },
        "Failed to dismiss.",
      );
    },
  };
}
