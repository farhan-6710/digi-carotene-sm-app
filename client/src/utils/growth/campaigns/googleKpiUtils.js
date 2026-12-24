import { formatCompact, formatCurrency, formatNumber, formatPercent } from "@/utils/growth/shared/formatters";

const twoDecimals = (value) => Number(value.toFixed(2));
// A share from 0 to 1 as a percentage. An unknown share stays unknown
const toPercent = (share) => (share === null ? null : twoDecimals(share * 100));
const divide = (total, by) => (by > 0 ? total / by : null);
const orNull = (value) => (value > 0 ? value : null);

// The Google numbers of a whole campaign or of one of its days. null: not known
export function buildGoogleKpiValues(row) {
  return {
    impressions: row.impressions,
    clicks: row.clicks,
    ctr: toPercent(divide(row.clicks, row.impressions)) ?? 0,
    spend: row.spend,
    avg_cpc: divide(row.spend, row.clicks),
    conversions: row.conversions,
    conversion_value: orNull(row.conversion_value),
    cost_per_conversion: divide(row.spend, row.conversions),
    conversion_rate: toPercent(divide(row.conversions, row.clicks)),
    roas: row.conversion_value > 0 ? divide(row.conversion_value, row.spend) : null,
    avg_cpm: orNull(row.cpm),
  };
}

// A Google number as text, or a dash when it is not known
export function formatGoogleKpiValue(format, value, currencyCode) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (format === "currency") return formatCurrency(value, currencyCode);
  if (format === "percent") return formatPercent(value);
  if (format === "compact") return formatCompact(value);
  return formatNumber(value);
}
