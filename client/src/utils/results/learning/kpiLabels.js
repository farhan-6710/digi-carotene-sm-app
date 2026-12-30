import { LEARNING_RATIO_KPI_KEYS } from "@/constants/results/learning/learning";
import { formatCpm, formatPercent } from "@/utils/results/shared/formatters";

const KPI_LABELS = {
  cost_per_result: "Cost per conversion",
  results_per_day: "Conversions per day",
  ctr: "CTR",
  cpm: "CPM",
  frequency: "Frequency",
  roas: "ROAS",
  conversion_rate: "Conversion rate",
};
const LOWER_IS_BETTER = ["cost_per_result", "cpm", "frequency"];

export const kpiLabel = (key) => KPI_LABELS[key];

// Which side is good: "lower" or "higher"
export const kpiDirection = (key) => (LOWER_IS_BETTER.includes(key) ? "lower" : "higher");

// What stands behind the target of a KPI: a currency, "%" or "x"
export function kpiUnit(key, currencyCode) {
  if (key === "cost_per_result" || key === "cpm") return currencyCode;
  if (LEARNING_RATIO_KPI_KEYS.has(key)) return "%";
  return key === "roas" ? "x" : "";
}

// A KPI as people read it: "1.25%", "3.10x", "4.5" or money
export function formatKpiValue(key, value, currencyCode) {
  if (value === null) return "—";
  if (LEARNING_RATIO_KPI_KEYS.has(key)) return formatPercent(value * 100);
  if (key === "roas") return `${value.toFixed(2)}x`;
  if (key === "results_per_day" || key === "frequency") return value.toFixed(1);
  return formatCpm(value, currencyCode);
}
