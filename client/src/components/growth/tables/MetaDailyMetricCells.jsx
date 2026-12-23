import { cn } from "@/lib/utils";
import { formatMetaDailyCell } from "@/utils/growth/campaigns/dailyMetricsUtils";

// The numbers of one row, in the column order the user chose
export function MetaDailyMetricCells({ metrics, currencyCode, columnIds }) {
  return columnIds.map((columnId) => (
    <div
      key={columnId}
      className={cn("text-right font-mono text-sm text-foreground", columnId === "conversions" && "text-primary")}
    >
      {formatMetaDailyCell(metrics, columnId, currencyCode)}
    </div>
  ));
}
