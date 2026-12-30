import { kpiDirection } from "@/utils/results/learning/kpiLabels";

const toKpis = (primary_kpi, secondary_kpis) => ({
  primary_kpi,
  primary_direction: kpiDirection(primary_kpi),
  secondary_kpis,
});

// What a campaign is judged by, from its goal or its Google campaign type
export function defaultKpisForCampaign(platform, objective) {
  const goal = (objective ?? "").toLowerCase();
  const hasAny = (...words) => words.some((word) => goal.includes(word));

  if (platform === "google_ads") {
    if (hasAny("performance_max", "shopping")) return toKpis("roas", ["results_per_day", "ctr", "cost_per_result"]);
    if (hasAny("search", "lead")) return toKpis("cost_per_result", ["results_per_day", "ctr", "conversion_rate"]);
    return toKpis("cost_per_result", ["results_per_day", "ctr", "cpm"]);
  }

  // The first match wins, so the order matters
  if (hasAny("whatsapp", "message", "conversation")) {
    return toKpis("cost_per_result", ["results_per_day", "ctr", "frequency", "cpm"]);
  }
  if (hasAny("sales", "purchase", "conversion")) return toKpis("roas", ["results_per_day", "ctr", "frequency"]);
  if (hasAny("traffic", "link")) return toKpis("cost_per_result", ["ctr", "cpm", "frequency"]);
  if (hasAny("awareness", "reach", "engagement")) return toKpis("cpm", ["frequency", "ctr", "results_per_day"]);
  return toKpis("cost_per_result", ["results_per_day", "ctr", "frequency", "cpm"]);
}
