import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { updateBenchmarkStatus } from "@/services/results/benchmarksService";
import { refreshBenchmarks } from "@/utils/results/learning/refreshBenchmarks";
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
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      <Button type="button" size="sm" disabled={isSaving} onClick={() => review("active")}>
        {isSaving && status === "active" ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Approve
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isSaving}
        onClick={() => review("rejected")}
      >
        {isSaving && status === "rejected" ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Reject
      </Button>
    </div>
  );
}
