import { MetricsTable } from "@/components/results/campaigns/MetricsTable";
import { useGoogleDailyColumns } from "@/hooks/results/campaigns/useGoogleDailyColumns";
import {
  buildGoogleKpiValues,
  formatGoogleKpiValue,
  getGoogleCampaignType,
} from "@/utils/results/campaigns/googleCampaigns";
import { dayLabel } from "@/utils/results/shared/formatters";

// The days of one Google campaign, with the numbers that its type has
export function GoogleDailyMetricsTable({ view }) {
  const columnChoice = useGoogleDailyColumns(getGoogleCampaignType(view.objective));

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
