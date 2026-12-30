import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { dismissNewBest } from "@/services/results/benchmarksService";
import { refreshBenchmarks } from "@/utils/results/learning/refreshBenchmarks";
import { showToast } from "@/utils/shared/showToast";

// Says that the last 7 days beat the active benchmark, until someone dismisses it
export function NewBestNotice({ benchmark, adAccountId, level, itemId, canDismiss, onReview }) {
  const queryClient = useQueryClient();

  // Hide the notice for 14 days. The page loads again after a failure too, as someone else may have changed it
  const { mutate: dismiss, isPending: isDismissing } = useMutation({
    mutationFn: () => dismissNewBest(benchmark.id, level),
    onSuccess: () => showToast("info", "Hidden for 14 days."),
    onError: (error) => showToast("error", error.message),
    onSettled: () => refreshBenchmarks(queryClient, adAccountId, level, itemId),
  });

  return (
    <div className="space-y-2 rounded-lg border bg-background p-3">
      <p>New best: the last 7 days beat the benchmark.</p>
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" onClick={onReview}>
          Update it
        </Button>
        {canDismiss ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={isDismissing}
            onClick={() => dismiss()}
          >
            {isDismissing ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Hide
          </Button>
        ) : null}
      </div>
    </div>
  );
}
