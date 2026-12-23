import {
  AD_COLUMNS,
  DEFAULT_COLUMN_IDS,
  GOOGLE_AD_COLUMNS_STORAGE_KEY,
  META_COLUMNS_STORAGE_KEY,
  META_ONLY_COLUMN_IDS,
} from "@/constants/growth/campaigns/dailyMetricsColumns";
import { usePersistedColumnIds } from "@/hooks/shared/usePersistedColumnIds";

const GOOGLE_AD_COLUMNS = AD_COLUMNS.filter((column) => !META_ONLY_COLUMN_IDS.includes(column.id));
const META_IDS = new Set(AD_COLUMNS.map((column) => column.id));
const GOOGLE_IDS = new Set(GOOGLE_AD_COLUMNS.map((column) => column.id));

// The columns the user chose for the tables of ad sets, ads and days, kept in this browser
export function useAdColumns(isGoogle) {
  const { columnIds, setColumnIds, moveColumn } = usePersistedColumnIds(
    isGoogle ? GOOGLE_AD_COLUMNS_STORAGE_KEY : META_COLUMNS_STORAGE_KEY,
    DEFAULT_COLUMN_IDS,
    isGoogle ? GOOGLE_IDS : META_IDS,
  );

  return {
    allColumns: isGoogle ? GOOGLE_AD_COLUMNS : AD_COLUMNS,
    chosenColumns: columnIds.map((id) => AD_COLUMNS.find((column) => column.id === id)),
    setColumnIds,
    moveColumn,
  };
}
