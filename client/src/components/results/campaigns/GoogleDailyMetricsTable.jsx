import { useMemo } from "react";

import { MetricsTable } from "@/components/results/campaigns/MetricsTable";
import { DEFAULT_COLUMN_IDS, GOOGLE_COLUMNS_STORAGE_KEY } from "@/constants/results/campaigns/dailyMetricsColumns";
import { GOOGLE_KPIS } from "@/constants/results/campaigns/googleKpis";
import { useSavedColumns } from "@/hooks/shared/useSavedColumns";
import {
  buildGoogleKpiValues,
  formatGoogleKpiValue,
  getGoogleCampaignType,
  googleKpisOfType,
} from "@/utils/results/campaigns/googleCampaigns";
import { dayLabel } from "@/utils/results/shared/formatters";

// The columns the user chose for the days of a Google campaign, kept in this browser
function useGoogleDailyColumns(typeId) {
  const kpis = useMemo(() => googleKpisOfType(typeId), [typeId]);
  const allowedIds = useMemo(() => new Set(kpis.map((kpi) => kpi.id)), [kpis]);

  // Only columns that this campaign type has
  const { columnIds, setColumnIds, moveColumn } = useSavedColumns(
    GOOGLE_COLUMNS_STORAGE_KEY,
    DEFAULT_COLUMN_IDS,
    allowedIds,
  );

  return { allColumns: kpis, chosenColumns: columnIds.map((id) => GOOGLE_KPIS[id]), setColumnIds, moveColumn };
}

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
