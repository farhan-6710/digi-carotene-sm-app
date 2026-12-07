import {
  formatCompact,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";

/** Google KPI value by its format; a missing or NaN value shows an em dash. */
export function formatGoogleKpiValue(
  format: "currency" | "percent" | "compact" | "number",
  value: number | null,
  currencyCode: string,
): string {
  if (value === null || Number.isNaN(value)) return "—";
  if (format === "currency") return formatCurrency(value, currencyCode);
  if (format === "percent") return formatPercent(value);
  if (format === "compact") return formatCompact(value);
  return formatNumber(value);
}
