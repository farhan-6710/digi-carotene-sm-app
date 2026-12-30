import { LEARNING_RATIO_KPI_KEYS } from "@/constants/results/learning/learning";

const sum = (rows, name) => rows.reduce((total, row) => total + row[name], 0);

export const totalResults = (rows) => sum(rows, "conversions");
export const totalSpend = (rows) => sum(rows, "spend");

export function median(values) {
  if (values.length === 0) return 0;
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

// The KPIs of some days, from the totals and never from the average of daily rates. undefined: not known for these days
export function kpisFromMetricRows(rows) {
  if (rows.length === 0) return {};
  const spend = totalSpend(rows);
  const conversions = totalResults(rows);
  const impressions = sum(rows, "impressions");
  const clicks = sum(rows, "clicks");
  // Only campaigns have a conversion value
  const conversionValue = rows.reduce((total, row) => total + (row.conversion_value ?? 0), 0);

  return {
    cost_per_result: conversions > 0 ? spend / conversions : undefined,
    results_per_day: conversions / rows.length,
    ctr: impressions > 0 ? clicks / impressions : undefined,
    cpm: impressions > 0 ? (spend / impressions) * 1000 : sum(rows, "cpm") / rows.length,
    frequency: sum(rows, "frequency") / rows.length,
    roas: spend > 0 ? conversionValue / spend : undefined,
    conversion_rate: clicks > 0 ? conversions / clicks : undefined,
  };
}

// One KPI, or null when it is not known. Rates are parts of 1. Some older benchmarks hold a percentage, such as 20 for 20%
export function readKpiValue(values, key) {
  const value = values[key];
  if (value === undefined || value === null || Number.isNaN(value)) return null;
  return LEARNING_RATIO_KPI_KEYS.has(key) && Math.abs(value) > 1 ? value / 100 : value;
}
