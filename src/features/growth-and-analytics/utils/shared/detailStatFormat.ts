import { formatCompact, formatCurrency, formatPercent } from "@/features/growth-and-analytics/utils/shared/formatters";

export type DetailStatFormat = "currency" | "percent" | "compact";

/** Formats a detail-card stat by its declared format. */
export function formatDetailStatValue(
  format: DetailStatFormat | undefined,
  value: number,
  currencyCode: string,
): string {
  if (format === "currency") return formatCurrency(value, currencyCode);
  if (format === "percent") return formatPercent(value);
  return formatCompact(value);
}

/** Meta targeting / creative summaries: the text, or an em dash when blank. */
export function summaryOrDash(value: string | null): string {
  return value?.trim() ? value : "—";
}
