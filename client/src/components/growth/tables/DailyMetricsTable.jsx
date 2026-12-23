import { useState } from "react";

import { BreakdownSelect } from "@/components/growth/tables/BreakdownSelect";
import { MetricsTable } from "@/components/growth/tables/MetricsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { useAdBreakdown } from "@/hooks/growth/campaigns/useAdBreakdown";
import { getBreakdownTableMode } from "@/utils/growth/campaigns/breakdownTableMode";
import { formatAdMetric } from "@/utils/growth/campaigns/dailyMetricsUtils";
import { dayLabel } from "@/utils/growth/shared/formatters";

// The days of a campaign, ad set or ad. For Meta they can be split by age, gender or placement instead
export function DailyMetricsTable({ level, itemId, view, range, isGoogle, columnChoice }) {
  const [breakdowns, setBreakdowns] = useState([]);
  const breakdownNumbers = useAdBreakdown(level, itemId, range, breakdowns);
  const { isBreakdown, leadingColumns, title } = getBreakdownTableMode(breakdowns);
  const didNotLoad = isBreakdown && breakdownNumbers.isLoadingError;

  const dayRows = view.dailyRows.map((day) => ({ id: day.metric_date, leading: [dayLabel(day.metric_date)], metrics: day }));
  const breakdownRows = breakdownNumbers.rows.map((row) => ({
    id: row.id,
    leading: leadingColumns.map(({ label }) => row[label.toLowerCase()] ?? ""),
    metrics: row.metrics,
  }));

  return (
    <>
      {breakdownNumbers.error ? (
        <ErrorBanner message={breakdownNumbers.error} onRetry={breakdownNumbers.retry} />
      ) : null}
      <MetricsTable
        title={title}
        description={isBreakdown ? "The same period, split by who saw the ads or where." : "The newest day comes first."}
        leadingColumns={leadingColumns}
        rows={isBreakdown ? breakdownRows : dayRows}
        columnChoice={columnChoice}
        formatMetric={(metrics, column) => formatAdMetric(metrics, column.id, view.currency_code)}
        actions={isGoogle ? null : <BreakdownSelect value={breakdowns} onChange={setBreakdowns} />}
        isLoading={isBreakdown && breakdownNumbers.isLoading}
        emptyPicture={didNotLoad ? undefined : "no-results"}
        emptyMessage={didNotLoad ? "These numbers could not be loaded." : "Nothing ran in this period. Choose another period."}
      />
    </>
  );
}
