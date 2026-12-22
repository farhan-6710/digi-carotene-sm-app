import { LEARNING_RATIO_KPI_KEYS } from "@/constants/growth/learning/campaignLearning";
import { formatCpm, formatPercent } from "@/utils/growth/shared/formatters";

// A KPI as people read it: "1.25%", "3.10x", "4.5" or money
export function formatKpiValue(key, value, currencyCode) {
  if (value === null) return "—";
  if (LEARNING_RATIO_KPI_KEYS.has(key)) return formatPercent(value * 100);
  if (key === "roas") return `${value.toFixed(2)}x`;
  if (key === "results_per_day" || key === "frequency") return value.toFixed(1);
  return formatCpm(value, currencyCode);
}
