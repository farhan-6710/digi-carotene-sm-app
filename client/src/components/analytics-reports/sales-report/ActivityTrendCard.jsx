import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import {
  ACTIVITY_BUCKET_COUNT,
  ACTIVITY_COLUMNS,
  ACTIVITY_GRAINS,
  SALES_TABLE_CLASS,
  SALES_TD_CLASS,
  SALES_TH_CLASS,
} from "@/constants/analytics-reports/sales-report/salesReport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchSalesReport } from "@/services/analytics-reports/sales-report/salesReportService";
import { bucketStart, scopedActivityTrend } from "@/utils/analytics-reports/sales-report/activityTrend";
import { formatIstDate } from "@/utils/leads/leadFormats";

const FIRST_COLUMN = { day: "Day of", week: "Week of", month: "Month of" };

// One row for each day, week or month, the newest first
function TrendTable({ rows, grain }) {
  return (
    <div className="overflow-x-auto">
      <table className={SALES_TABLE_CLASS}>
        <thead>
          <tr>
            <th className={SALES_TH_CLASS}>{FIRST_COLUMN[grain]}</th>
            {ACTIVITY_COLUMNS.map((column) => (
              <th key={column.key} className={SALES_TH_CLASS}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.label}>
              <td className={SALES_TD_CLASS}>{formatIstDate(`${row.label}T12:00:00+05:30`)}</td>
              {ACTIVITY_COLUMNS.map((column) => (
                <td key={column.key} className={SALES_TD_CLASS}>{row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// The work of the last six days, weeks or months. It has its own range, whatever the period of the page is
export function ActivityTrendCard({ filters }) {
  const [grain, setGrain] = useState("month");
  const firstDay = bucketStart(grain, ACTIVITY_BUCKET_COUNT - 1, new Date());
  const from = new Date(`${firstDay}T00:00:00+05:30`).toISOString();

  // Fetch the work since that day using the sales report API
  const reportQuery = useQuery({
    queryKey: QUERY_KEYS.SALES_REPORT(from),
    queryFn: () => fetchSalesReport({ from }),
    gcTime: 0,
  });

  return (
    <FadeIn as="section" className="space-y-3 raised-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-title">Activity trend</h2>
          <p className="mt-1 text-xs text-muted-foreground">Compare the last days, weeks or months.</p>
        </div>
        <ViewSwitch label="Group by" items={ACTIVITY_GRAINS} value={grain} onChange={setGrain} />
      </div>

      {reportQuery.error ? (
        <ErrorBanner message={reportQuery.error.message} onRetry={() => void reportQuery.refetch()} />
      ) : null}

      <FadeInOnChange tab={grain}>
        {reportQuery.isLoadingError ? null : reportQuery.isPending ? (
          <RowsSkeleton rows={4} />
        ) : (
          <TrendTable rows={scopedActivityTrend(reportQuery.data, filters, grain, ACTIVITY_BUCKET_COUNT)} grain={grain} />
        )}
      </FadeInOnChange>
    </FadeIn>
  );
}
