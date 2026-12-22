import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { dismissNewBest } from "@/services/growth/benchmarksService";
import { refreshBenchmarks } from "@/utils/growth/learning/refreshBenchmarks";
import { showToast } from "@/utils/shared/showToast";

// Says that the last 7 days beat the active benchmark, until someone dismisses it
export function NewBestNotice({ benchmark, adAccountId, level, itemId, canDismiss, onReview }) {
  const queryClient = useQueryClient();

  // Hide the notice for 14 days. The page loads again after a failure too, as someone else may have changed it
  const { mutate: dismiss, isPending: isDismissing } = useMutation({
    mutationFn: () => dismissNewBest(benchmark.id, level),
    onSuccess: () => showToast("info", "New best dismissed for 14 days."),
    onError: (error) => showToast("error", error.message),
    onSettled: () => refreshBenchmarks(queryClient, adAccountId, level, itemId),
  });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
      <p className="text-sm text-foreground">
        New best — this campaign beat its benchmark for 7 days.
      </p>
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={onReview}>
          Review
        </Button>
        {canDismiss ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="rounded-full"
            disabled={isDismissing}
            onClick={() => dismiss()}
          >
            {isDismissing ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Dismiss
          </Button>
        ) : null}
      </div>
    </div>
  );
}
