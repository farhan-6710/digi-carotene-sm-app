import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import { META_DAILY_METRIC_COLUMNS } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignDetailLayout";
import type { MetaDailyMetricCellsProps } from "@/features/growth-and-analytics/types/metricTableComponents";
import { formatMetaDailyCell } from "@/features/growth-and-analytics/utils/campaigns/metaDailyCellFormat";
import { cn } from "@/shared/lib/utils";

/** Metric cells of one row, in the user's chosen column order. */
export function MetaDailyMetricCells({
  metrics,
  currencyCode,
  columnIds,
}: MetaDailyMetricCellsProps) {
  return (
    <>
      {columnIds.map((columnId) => {
        const label =
          META_DAILY_METRIC_COLUMNS.find((column) => column.id === columnId)
            ?.label ?? columnId;
        return (
          <div
            key={columnId}
            className={cn(
              "text-right font-mono text-sm text-foreground",
              columnId === "conversions" && "text-primary",
            )}
          >
            <MobileLabel>{label.toUpperCase()}</MobileLabel>
            {formatMetaDailyCell(metrics, columnId, currencyCode)}
          </div>
        );
      })}
    </>
  );
}
