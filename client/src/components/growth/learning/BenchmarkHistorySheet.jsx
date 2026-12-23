import { useQuery } from "@tanstack/react-query";

import { BenchmarkTargets } from "@/components/growth/learning/BenchmarkTargets";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Illustration } from "@/components/shared/Illustration";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BENCHMARK_STATUS_LABELS } from "@/constants/growth/learning/learning";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchBenchmarks } from "@/services/growth/benchmarksService";
import { formatDay } from "@/utils/growth/learning/learningRange";
import { benchmarkSourceText } from "@/utils/growth/learning/learningWords";

// The side panel with every benchmark of one campaign or ad set, newest first
export function BenchmarkHistorySheet({ item, kpiKeys, currencyCode, onClose }) {
  const { adAccountId, level, itemId } = item;

  // Fetch the benchmarks when the panel opens
  const query = useQuery({
    queryKey: QUERY_KEYS.BENCHMARKS(adAccountId, level, itemId),
    queryFn: () => fetchBenchmarks(adAccountId, level, itemId),
  });

  return (
    <Sheet open onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Benchmark history</SheetTitle>
          <SheetDescription>What the numbers were compared with, newest first.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}
          {query.isPending ? (
            <RowsSkeleton rows={4} />
          ) : query.isLoadingError ? null : query.data.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <Illustration name="no-results" />
              <p className="text-muted-foreground">No benchmark was set yet.</p>
            </div>
          ) : (
            <PagedList
              className="divide-y"
              rows={query.data}
              renderRow={(row) => (
                <li key={row.id} className="space-y-2 py-4 first:pt-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <StatusLabel
                      label={BENCHMARK_STATUS_LABELS[row.status]}
                      isOn={row.status === "active"}
                      className="font-semibold"
                    />
                    <span className="text-xs text-muted-foreground">{formatDay(row.created_at.slice(0, 10))}</span>
                  </div>
                  <p>{benchmarkSourceText(row)}</p>
                  {row.reason ? <p className="text-muted-foreground wrap-anywhere">{row.reason}</p> : null}
                  <BenchmarkTargets values={row.values} kpiKeys={kpiKeys} currencyCode={currencyCode} />
                </li>
              )}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
