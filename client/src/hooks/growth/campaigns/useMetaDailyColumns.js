import {
  META_DAILY_METRIC_COLUMNS,
  META_DAILY_METRICS_COLUMNS_STORAGE_KEY,
  META_DAILY_METRICS_DEFAULT_COLUMN_IDS,
} from "@/constants/growth/campaigns/dailyMetricsColumns";
import { usePersistedColumnIds } from "@/hooks/shared/usePersistedColumnIds";

const META_ALLOWED_IDS = new Set(META_DAILY_METRIC_COLUMNS.map((column) => column.id));

const metricOptions = META_DAILY_METRIC_COLUMNS.map((column) => ({ value: column.id, label: column.label }));

// The columns the user chose for the days of a Meta campaign, kept in this browser
export function useMetaDailyColumns() {
  const { columnIds, setColumnIds, moveColumn } = usePersistedColumnIds(
    META_DAILY_METRICS_COLUMNS_STORAGE_KEY,
    META_DAILY_METRICS_DEFAULT_COLUMN_IDS,
    META_ALLOWED_IDS,
  );

  const metricColumns = columnIds.map((id) => {
    const { label } = META_DAILY_METRIC_COLUMNS.find((column) => column.id === id);
    return { id, label: label.toUpperCase(), title: label, align: "right", reorderable: true };
  });

  return { metricOptions, selectedColumnIds: columnIds, setColumnIds, moveColumn, metricColumns };
}
