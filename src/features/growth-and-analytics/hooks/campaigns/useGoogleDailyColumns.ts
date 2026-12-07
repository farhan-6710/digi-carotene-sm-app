import { useMemo } from "react";

import {
  DAILY_METRICS_DEFAULT_COLUMN_IDS,
  GOOGLE_DAILY_METRICS_COLUMNS_STORAGE_KEY,
} from "@/features/growth-and-analytics/constants/campaigns/googleCampaignDetailLayout";
import { GOOGLE_CAMPAIGN_KPI_DEFS } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignTypeMatrix";
import type { GoogleCampaignKpiId, GoogleCampaignTypeId } from "@/features/growth-and-analytics/types/googleCampaigns";
import { googleCampaignRenderableKpis } from "@/features/growth-and-analytics/utils/campaigns/resolveGoogleCampaignType";
import { usePersistedColumnIds } from "@/shared/hooks/usePersistedColumnIds";

/** Google daily-metrics columns for this campaign type that the user picked (saved in storage). */
export function useGoogleDailyColumns(typeId: GoogleCampaignTypeId) {
  const metricOptions = useMemo(
    () =>
      googleCampaignRenderableKpis(typeId).map((kpi) => ({
        value: kpi.id,
        label: kpi.label,
      })),
    [typeId],
  );

  const renderableIds = useMemo(
    () => new Set(metricOptions.map((option) => option.value as GoogleCampaignKpiId)),
    [metricOptions],
  );

  const { columnIds, setColumnIds, moveColumn } = usePersistedColumnIds(
    GOOGLE_DAILY_METRICS_COLUMNS_STORAGE_KEY,
    DAILY_METRICS_DEFAULT_COLUMN_IDS,
    renderableIds,
  );

  const selectedMetrics = useMemo(
    () =>
      columnIds
        .filter((id): id is GoogleCampaignKpiId =>
          renderableIds.has(id as GoogleCampaignKpiId),
        )
        .map((id) => GOOGLE_CAMPAIGN_KPI_DEFS[id]),
    [columnIds, renderableIds],
  );

  const columns = [
    { label: "DATE" },
    ...selectedMetrics.map((metric) => ({
      id: metric.id,
      label: metric.label.toUpperCase(),
      title: metric.label,
      align: "right" as const,
      reorderable: true,
    })),
  ];

  return { metricOptions, columnIds, setColumnIds, moveColumn, selectedMetrics, columns };
}
