const KPI_LABELS = {
  cost_per_result: "Cost / result",
  results_per_day: "Results / day",
  ctr: "CTR",
  cpm: "CPM",
  frequency: "Frequency",
  roas: "ROAS",
  conversion_rate: "Conv. rate",
  search_impression_share: "Search IS",
};

const KPI_DIRECTION = {
  cost_per_result: "lower",
  results_per_day: "higher",
  ctr: "higher",
  cpm: "lower",
  frequency: "lower",
  roas: "higher",
  conversion_rate: "higher",
  search_impression_share: "higher",
};

export function kpiLabel(key) {
  return KPI_LABELS[key];
}

export function kpiDirection(key) {
  return KPI_DIRECTION[key];
}

/** Defaults from campaign objective / Google campaign type (PDF §7.1, simplified). */
export function defaultKpisForCampaign(platform, objective) {
  const goal = (objective ?? "").toLowerCase();

  if (platform === "google_ads") {
    if (goal.includes("performance_max") || goal.includes("shopping")) {
      return {
        primary_kpi: "roas",
        primary_direction: "higher",
        secondary_kpis: ["results_per_day", "ctr", "cost_per_result"],
      };
    }
    if (goal.includes("search") || goal.includes("lead")) {
      return {
        primary_kpi: "cost_per_result",
        primary_direction: "lower",
        secondary_kpis: [
          "results_per_day",
          "ctr",
          "conversion_rate",
          "search_impression_share",
        ],
      };
    }
    return {
      primary_kpi: "cost_per_result",
      primary_direction: "lower",
      secondary_kpis: ["results_per_day", "ctr", "cpm"],
    };
  }

  if (goal.includes("whatsapp") || goal.includes("message") || goal.includes("conversation")) {
    return {
      primary_kpi: "cost_per_result",
      primary_direction: "lower",
      secondary_kpis: ["results_per_day", "ctr", "frequency", "cpm"],
    };
  }
  if (goal.includes("sales") || goal.includes("purchase") || goal.includes("conversion")) {
    return {
      primary_kpi: "roas",
      primary_direction: "higher",
      secondary_kpis: ["results_per_day", "ctr", "frequency"],
    };
  }
  if (goal.includes("traffic") || goal.includes("link")) {
    return {
      primary_kpi: "cost_per_result",
      primary_direction: "lower",
      secondary_kpis: ["ctr", "cpm", "frequency"],
    };
  }
  if (goal.includes("awareness") || goal.includes("reach") || goal.includes("engagement")) {
    return {
      primary_kpi: "cpm",
      primary_direction: "lower",
      secondary_kpis: ["frequency", "ctr", "results_per_day"],
    };
  }

  return {
    primary_kpi: "cost_per_result",
    primary_direction: "lower",
    secondary_kpis: ["results_per_day", "ctr", "frequency", "cpm"],
  };
}
