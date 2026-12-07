import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { AdMetricCellsProps } from "@/features/growth-and-analytics/types/metricTableComponents";
import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";

/** The eight fixed metric cells of one ad row (ads list, daily and breakdown tables). */
export function AdMetricCells({ metrics, currencyCode }: AdMetricCellsProps) {
  const ctr = metrics.impressions
    ? Number(((metrics.clicks / metrics.impressions) * 100).toFixed(2))
    : 0;

  return (
    <>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>SPEND</MobileLabel>
        {formatCurrency(metrics.spend, currencyCode)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>IMPRESSIONS</MobileLabel>
        {formatCompact(metrics.impressions)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>REACH</MobileLabel>
        {formatCompact(metrics.reach)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>CLICKS</MobileLabel>
        {formatCompact(metrics.clicks)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>CTR</MobileLabel>
        {formatPercent(ctr)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>CPM</MobileLabel>
        {formatCpm(metrics.cpm, currencyCode)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        <MobileLabel>FREQ.</MobileLabel>
        {formatFrequency(metrics.frequency)}
      </div>
      <div className="text-right font-mono text-sm text-primary">
        <MobileLabel>CONVERSIONS</MobileLabel>
        {formatCompact(metrics.conversions)}
      </div>
    </>
  );
}
