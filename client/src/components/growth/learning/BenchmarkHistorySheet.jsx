import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchBenchmarks } from "@/services/growth/benchmarksService";

// The side panel with every benchmark of one campaign or ad set, newest first
export function BenchmarkHistorySheet({ open, onOpenChange, adAccountId, level, itemId }) {
  // Fetch the benchmarks when the panel opens
  const query = useQuery({
    queryKey: QUERY_KEYS.BENCHMARKS(adAccountId, level, itemId),
    queryFn: () => fetchBenchmarks(adAccountId, level, itemId),
    enabled: open,
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-[420px]">
        <SheetHeader>
          <SheetTitle>Benchmark history</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-3 px-4 pb-6">
          {query.isError ? (
            <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} />
          ) : null}
          {query.isPending ? (
            <RowsSkeleton rows={4} />
          ) : query.isLoadingError ? null : query.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No benchmarks yet.</p>
          ) : (
            query.data.map((row) => (
              <div
                key={row.id}
                className="rounded-lg border border-border p-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase">
                    {row.status}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {row.mode}
                    {row.method ? ` · ${row.method}` : ""}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                  {new Date(row.created_at).toLocaleString()}
                </p>
                {row.reason ? (
                  <p className="mt-2 text-muted-foreground">{row.reason}</p>
                ) : null}
                <pre className="mt-2 overflow-x-auto rounded bg-muted/40 p-2 font-mono text-[11px]">
                  {JSON.stringify(row.values, null, 2)}
                </pre>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
