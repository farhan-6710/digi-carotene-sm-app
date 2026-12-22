import { MobileLabel } from "@/components/growth/tables/tableBits";
import { META_DAILY_METRIC_COLUMNS } from "@/constants/growth/campaigns/googleCampaignDetailLayout";
import { formatMetaDailyCell } from "@/utils/growth/campaigns/metaDailyCellFormat";
import { cn } from "@/lib/utils";

/** Metric cells of one row, in the user's chosen column order. */
export function MetaDailyMetricCells({
  metrics,
  currencyCode,
  columnIds,
}) {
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
