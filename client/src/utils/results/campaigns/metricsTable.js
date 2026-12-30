import {
  formatCompact,
  formatConversions,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/utils/results/shared/formatters";

// The narrowest a column may be
const METRIC_PX = 100;
const NAME_PX = 220;
const SHORT_NAME_PX = 96;
const TABLE_PADDING_PX = 40;
const GAP_PX = 16;

// The columns of a table of numbers: the first ones say what the row is, one number each follows. They share the free
// width, and scroll sideways when there are too many. isNamed: the first column is a long name, not a date
export function metricsGridLayout(leadingCount, metricCount, isNamed = false) {
  const firstPx = isNamed ? NAME_PX : SHORT_NAME_PX;
  const widths = [firstPx, ...Array(leadingCount - 1).fill(SHORT_NAME_PX), ...Array(metricCount).fill(METRIC_PX)];

  return {
    // The header and every row are separate grids, so no width may depend on the text in it
    gridStyle: {
      gridTemplateColumns: widths.map((px, index) => `minmax(${px}px, ${isNamed && index === 0 ? 2 : 1}fr)`).join(" "),
    },
    contentMinWidthPx: widths.reduce((sum, px) => sum + px, 0) + (widths.length - 1) * GAP_PX + TABLE_PADDING_PX,
  };
}

// One number of an ad set, an ad or a day as text. A cost without conversions is a dash
export function formatAdMetric(metrics, columnId, currencyCode) {
  const ctr = metrics.impressions
    ? Number(((metrics.clicks / metrics.impressions) * 100).toFixed(2))
    : 0;

  if (columnId === "spend") return formatCurrency(metrics.spend, currencyCode);
  if (columnId === "cost_per_conversion") {
    return metrics.conversions > 0 ? formatCpm(metrics.spend / metrics.conversions, currencyCode) : "—";
  }
  if (columnId === "impressions") return formatCompact(metrics.impressions);
  if (columnId === "reach") return formatCompact(metrics.reach);
  if (columnId === "clicks") return formatCompact(metrics.clicks);
  if (columnId === "ctr") return formatPercent(ctr);
  if (columnId === "cpm") return formatCpm(metrics.cpm, currencyCode);
  if (columnId === "frequency") return formatFrequency(metrics.frequency);
  return formatConversions(metrics.conversions);
}

// How the table of days is split. Age and gender together give two first columns. Without a split: the days
export function getBreakdownTableMode(breakdowns) {
  const labels = breakdowns.includes("placement")
    ? ["Placement"]
    : [breakdowns.includes("age") && "Age", breakdowns.includes("gender") && "Gender"].filter(Boolean);

  return {
    isBreakdown: labels.length > 0,
    leadingColumns: (labels.length > 0 ? labels : ["Date"]).map((label) => ({ label })),
    title: labels.length > 0 ? `By ${labels.join(" and ").toLowerCase()}` : "Day by day",
  };
}
