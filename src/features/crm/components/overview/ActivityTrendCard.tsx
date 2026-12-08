import { CrmSegmentedControl } from "@/features/crm/components/CrmSegmentedControl";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { ACTIVITY_COLUMNS, ACTIVITY_GRAINS } from "@/features/crm/constants/overview";
import { SALES_TABLE_CLASS, SALES_TD_CLASS, SALES_TH_CLASS } from "@/features/crm/constants/salesDashboard";
import { useActivityTrend } from "@/features/crm/hooks/useActivityTrend";
import { formatIstDate } from "@/features/crm/utils/istDateUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";

export function ActivityTrendCard() {
  const trend = useActivityTrend();

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Activity trend</h3>
          <p className="mt-1 text-xs text-muted-foreground">Work logged in recent periods.</p>
        </div>
        <CrmSegmentedControl label="Group by" items={ACTIVITY_GRAINS} value={trend.grain} onChange={trend.setGrain} />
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
