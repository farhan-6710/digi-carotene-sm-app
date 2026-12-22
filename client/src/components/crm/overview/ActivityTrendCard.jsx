import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ACTIVITY_COLUMNS, ACTIVITY_GRAINS } from "@/constants/crm/overview";
import { SALES_TABLE_CLASS, SALES_TD_CLASS, SALES_TH_CLASS } from "@/constants/crm/salesDashboard";
import { useActivityTrend } from "@/hooks/crm/useActivityTrend";
import { formatIstDate } from "@/utils/crm/istDateUtils";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

export function ActivityTrendCard() {
  const trend = useActivityTrend();

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Activity trend</h3>
          <p className="mt-1 text-xs text-muted-foreground">Work logged in recent periods.</p>
        </div>
        <SegmentedControl label="Group by" items={ACTIVITY_GRAINS} value={trend.grain} onChange={trend.setGrain} size="sm" />
      </div>
      {trend.error ? <ErrorBanner message={trend.error} onRetry={() => void trend.reload()} /> : null}
      {trend.isLoading ? (
        <RowsSkeleton rows={4} />
      ) : (
        <div className="overflow-x-auto">
          <table className={SALES_TABLE_CLASS}>
            <thead>
              <tr>
                <th className={SALES_TH_CLASS}>{trend.grain === "month" ? "Month of" : `${trend.grain === "week" ? "Week" : "Day"} of`}</th>
                {ACTIVITY_COLUMNS.map((column) => (
                  <th key={column.key} className={SALES_TH_CLASS}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {trend.buckets.map((bucket) => (
                <tr key={bucket.label}>
                  <td className={SALES_TD_CLASS}>{formatIstDate(`${bucket.label}T12:00:00+05:30`)}</td>
                  {ACTIVITY_COLUMNS.map((column) => (
                    <td key={column.key} className={SALES_TD_CLASS}>{bucket[column.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
