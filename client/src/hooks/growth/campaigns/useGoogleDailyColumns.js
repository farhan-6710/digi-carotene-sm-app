import { useMemo } from "react";

import { DEFAULT_COLUMN_IDS, GOOGLE_COLUMNS_STORAGE_KEY } from "@/constants/growth/campaigns/dailyMetricsColumns";
import { GOOGLE_KPIS } from "@/constants/growth/campaigns/googleKpis";
import { usePersistedColumnIds } from "@/hooks/shared/usePersistedColumnIds";
import { googleKpisOfType } from "@/utils/growth/campaigns/campaignTypeUtils";

// The columns the user chose for the days of a Google campaign, kept in this browser
export function useGoogleDailyColumns(typeId) {
  const kpis = useMemo(() => googleKpisOfType(typeId), [typeId]);
  const allowedIds = useMemo(() => new Set(kpis.map((kpi) => kpi.id)), [kpis]);

  // Only columns that this campaign type has
  const { columnIds, setColumnIds, moveColumn } = usePersistedColumnIds(
    GOOGLE_COLUMNS_STORAGE_KEY,
    DEFAULT_COLUMN_IDS,
    allowedIds,
  );

  return { allColumns: kpis, chosenColumns: columnIds.map((id) => GOOGLE_KPIS[id]), setColumnIds, moveColumn };
}
