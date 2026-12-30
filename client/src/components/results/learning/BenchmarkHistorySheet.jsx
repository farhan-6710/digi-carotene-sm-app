import { useQuery } from "@tanstack/react-query";

import { BenchmarkHistoryRow } from "@/components/results/learning/BenchmarkHistoryRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Illustration } from "@/components/shared/Illustration";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchBenchmarks } from "@/services/results/benchmarksService";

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
          {query.isPending ? <RowsSkeleton rows={4} /> : null}
          {query.data?.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <Illustration name="no-results" />
              <p className="text-muted-foreground">No benchmark was set yet.</p>
            </div>
          ) : null}
          {query.data?.length > 0 ? (
            <PagedList
              rows={query.data}
              renderRow={(benchmark) => (
                <BenchmarkHistoryRow
                  key={benchmark.id}
                  benchmark={benchmark}
                  kpiKeys={kpiKeys}
                  currencyCode={currencyCode}
                />
              )}
            />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
