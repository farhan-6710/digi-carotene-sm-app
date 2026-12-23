import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/utils/growth/shared/formatters";

// The eight fixed metric cells of one ad row (ads list, daily and breakdown tables)
export function AdMetricCells({ metrics, currencyCode }) {
  const ctr = metrics.impressions
    ? Number(((metrics.clicks / metrics.impressions) * 100).toFixed(2))
    : 0;

  return (
    <>
      <div className="text-right font-mono text-sm text-foreground">
        {formatCurrency(metrics.spend, currencyCode)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        {formatCompact(metrics.impressions)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        {formatCompact(metrics.reach)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        {formatCompact(metrics.clicks)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        {formatPercent(ctr)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        {formatCpm(metrics.cpm, currencyCode)}
      </div>
      <div className="text-right font-mono text-sm text-foreground">
        {formatFrequency(metrics.frequency)}
      </div>
      <div className="text-right font-mono text-sm text-primary">
        {formatCompact(metrics.conversions)}
      </div>
    </>
  );
}
