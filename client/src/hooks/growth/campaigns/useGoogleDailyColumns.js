import { useMemo } from "react";

import {
  GOOGLE_DAILY_METRICS_COLUMNS_STORAGE_KEY,
  GOOGLE_DAILY_METRICS_DEFAULT_COLUMN_IDS,
} from "@/constants/growth/campaigns/dailyMetricsColumns";
import { GOOGLE_KPIS } from "@/constants/growth/campaigns/googleKpis";
import { usePersistedColumnIds } from "@/hooks/shared/usePersistedColumnIds";
import { googleKpisOfType } from "@/utils/growth/campaigns/campaignTypeUtils";

// The columns the user chose for the days of a Google campaign, kept in this browser
export function useGoogleDailyColumns(typeId) {
  const kpis = useMemo(() => googleKpisOfType(typeId), [typeId]);
  const allowedIds = useMemo(() => new Set(kpis.map((kpi) => kpi.id)), [kpis]);

  // Only columns that this campaign type has
  const { columnIds, setColumnIds, moveColumn } = usePersistedColumnIds(
    GOOGLE_DAILY_METRICS_COLUMNS_STORAGE_KEY,
    GOOGLE_DAILY_METRICS_DEFAULT_COLUMN_IDS,
    allowedIds,
  );
  const selectedMetrics = columnIds.map((id) => GOOGLE_KPIS[id]);

  const columns = [
    { label: "DATE" },
    ...selectedMetrics.map((metric) => ({
      id: metric.id,
      label: metric.label.toUpperCase(),
      title: metric.label,
      align: "right",
      reorderable: true,
    })),
  ];

  return {
    metricOptions: kpis.map((kpi) => ({ value: kpi.id, label: kpi.label })),
    columnIds,
    setColumnIds,
    moveColumn,
    selectedMetrics,
    columns,
  };
}
