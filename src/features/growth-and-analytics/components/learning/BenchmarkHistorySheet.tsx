import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import type { CampaignBenchmark } from "@/features/growth-and-analytics/types/benchmarks";
import { fetchAdsetBenchmarkHistory } from "@/services/growth/adsetBenchmarkService";

import { useCallback } from "react";

import { fetchBenchmarkHistory } from "@/services/growth/campaignBenchmarkService";
import { useFetch } from "@/shared/hooks/useFetch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";

type BenchmarkHistorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adAccountId: string;
  entityId: string;
  scope?: "campaign" | "adset";
};

export function BenchmarkHistorySheet({
  open,
  onOpenChange,
  adAccountId,
  entityId,
  scope = "campaign",
}: BenchmarkHistorySheetProps) {
  const load = useCallback(async (): Promise<CampaignBenchmark[]> => {
    if (!open || !adAccountId || !entityId) return [];
    if (scope === "adset") {
      return fetchAdsetBenchmarkHistory(adAccountId, entityId);
    }
    return fetchBenchmarkHistory(adAccountId, entityId);
  }, [open, adAccountId, entityId, scope]);

  const { data: rows, isLoading } = useFetch(load, []);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-[420px]">
        <SheetHeader>
          <SheetTitle>Benchmark history</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-3 px-4 pb-6">
          {isLoading ? (
            <RowsSkeleton rows={4} />
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No benchmarks yet.</p>
          ) : (
            rows.map((row) => (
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
                  {new Date(row.createdAt).toLocaleString()}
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
