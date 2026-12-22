import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { updateBenchmarkStatus } from "@/services/growth/benchmarksService";
import { refreshBenchmarks } from "@/utils/growth/learning/refreshBenchmarks";
import { showToast } from "@/utils/shared/showToast";

// Approve or reject the benchmark that waits for approval
export function BenchmarkReviewButtons({ benchmark, adAccountId, level, itemId }) {
  const queryClient = useQueryClient();

  // Save the answer. The page loads again after a failure too, as someone else may have answered first
  const { mutate: review, isPending: isSaving, variables: status } = useMutation({
    mutationFn: (newStatus) => updateBenchmarkStatus(benchmark.id, level, newStatus),
    onSuccess: (_, newStatus) => {
      if (newStatus === "active") showToast("success", "Benchmark approved.");
      else showToast("info", "Benchmark rejected.");
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => refreshBenchmarks(queryClient, adAccountId, level, itemId),
  });

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" disabled={isSaving} onClick={() => review("active")}>
        {isSaving && status === "active" ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Approve pending
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="rounded-full"
        disabled={isSaving}
        onClick={() => review("rejected")}
      >
        {isSaving && status === "rejected" ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Reject
      </Button>
    </div>
  );
}
