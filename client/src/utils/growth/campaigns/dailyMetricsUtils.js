import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/utils/growth/shared/formatters";

const METRIC_COL_MIN_PX = 128;

const LEADING_COL_PX = 136;

const TABLE_PAD_PX = 48;

// Matches Tailwind `gap-4` on daily metric header/rows
const GRID_GAP_PX = 16;

// Unlimited metric columns via inline grid-template (avoids Tailwind purge). Fixed px tracks only — header and body
// are separate grids; `max-content` / content-based fr sizing makes them diverge (wide labels vs short numbers)
export function dailyMetricsGridLayout(metricCount, leadingCols = 1) {
  const n = Math.max(metricCount, 1);
  const leading =
    leadingCols === 2
      ? `${LEADING_COL_PX}px ${LEADING_COL_PX}px`
      : `${LEADING_COL_PX}px`;
  const metrics = `repeat(${n}, ${METRIC_COL_MIN_PX}px)`;
  const totalCols = leadingCols + n;

  return {
    gridClass: "grid",
    gridStyle: {
      gridTemplateColumns: `${leading} ${metrics}`,
    },
    contentMinWidthPx:
      leadingCols * LEADING_COL_PX +
      n * METRIC_COL_MIN_PX +
      Math.max(0, totalCols - 1) * GRID_GAP_PX +
      TABLE_PAD_PX,
  };
}

// Display text for one Meta daily-metrics column; CTR is derived from clicks / impressions
export function formatMetaDailyCell(metrics, columnId, currencyCode) {
  const ctr = metrics.impressions
    ? Number(((metrics.clicks / metrics.impressions) * 100).toFixed(2))
    : 0;

  if (columnId === "spend") return formatCurrency(metrics.spend, currencyCode);
  if (columnId === "impressions") return formatCompact(metrics.impressions);
  if (columnId === "reach") return formatCompact(metrics.reach);
  if (columnId === "clicks") return formatCompact(metrics.clicks);
  if (columnId === "ctr") return formatPercent(ctr);
  if (columnId === "cpm") return formatCpm(metrics.cpm, currencyCode);
  if (columnId === "frequency") return formatFrequency(metrics.frequency);
  return formatCompact(metrics.conversions);
}
