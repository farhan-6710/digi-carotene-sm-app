import { useMemo } from "react";

import {
  META_DAILY_METRIC_COLUMNS,
  META_DAILY_METRICS_COLUMNS_STORAGE_KEY,
  META_DAILY_METRICS_DEFAULT_COLUMN_IDS,
} from "@/constants/growth/campaigns/googleCampaignDetailLayout";
import { usePersistedColumnIds } from "@/hooks/shared/usePersistedColumnIds";

const META_ALLOWED_IDS = new Set(
  META_DAILY_METRIC_COLUMNS.map((column) => column.id),
);

/** Meta daily-metrics columns the user picked (saved in storage) and their header defs. */
export function useMetaDailyColumns() {
  const metricOptions = META_DAILY_METRIC_COLUMNS.map((column) => ({
    value: column.id,
    label: column.label,
  }));

  const { columnIds, setColumnIds, moveColumn } = usePersistedColumnIds(
    META_DAILY_METRICS_COLUMNS_STORAGE_KEY,
    META_DAILY_METRICS_DEFAULT_COLUMN_IDS,
    META_ALLOWED_IDS,
  );

  const selectedColumnIds = useMemo(
    () =>
      columnIds.filter((id) =>
        META_ALLOWED_IDS.has(id),
      ),
    [columnIds],
  );

  const metricColumns = selectedColumnIds.map((id) => {
    const label =
      META_DAILY_METRIC_COLUMNS.find((column) => column.id === id)?.label ?? id;
    return {
      id,
      label: label.toUpperCase(),
      title: label,
      align: "right",
      reorderable: true,
    };
  });

  return { metricOptions, selectedColumnIds, setColumnIds, moveColumn, metricColumns };
}
