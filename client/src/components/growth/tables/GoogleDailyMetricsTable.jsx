import { MetricsTable } from "@/components/growth/tables/MetricsTable";
import { useGoogleDailyColumns } from "@/hooks/growth/campaigns/useGoogleDailyColumns";
import { resolveGoogleCampaignType } from "@/utils/growth/campaigns/campaignTypeUtils";
import { buildGoogleKpiValues, formatGoogleKpiValue } from "@/utils/growth/campaigns/googleKpiUtils";
import { dayLabel } from "@/utils/growth/shared/formatters";

// The days of one Google campaign, with the numbers that its type has
export function GoogleDailyMetricsTable({ view }) {
  const columnChoice = useGoogleDailyColumns(resolveGoogleCampaignType(view.objective));

  return (
    <MetricsTable
      title="Day by day"
      description="The newest day comes first."
      leadingColumns={[{ label: "Date" }]}
      rows={view.dailyRows.map((day) => ({
        id: day.metric_date,
        leading: [dayLabel(day.metric_date)],
        metrics: buildGoogleKpiValues(day),
      }))}
      columnChoice={columnChoice}
      formatMetric={(values, column) => formatGoogleKpiValue(column.format, values[column.id], view.currency_code)}
      emptyMessage="Nothing ran in this period. Choose another period."
    />
  );
}
