import { formatCompact, formatCurrency, formatPercent } from "@/utils/growth/shared/formatters";

/** Formats a detail-card stat by its declared format. */
export function formatDetailStatValue(format, value, currencyCode) {
  if (format === "currency") return formatCurrency(value, currencyCode);
  if (format === "percent") return formatPercent(value);
  return formatCompact(value);
}

/** Meta targeting / creative summaries: the text, or an em dash when blank. */
export function summaryOrDash(value) {
  return value?.trim() ? value : "—";
}
