import { readBestWindow } from "./bestWindows";
import { ADSET_DAYS, CAMPAIGN_DAYS } from "./growthDays";

// The tables of a campaign and of an ad set. Their columns are the same, only the id differs
export const LEVELS = {
  campaign: {
    idColumn: "campaign_id",
    daysTable: CAMPAIGN_DAYS.table,
    kpiTable: "campaign_kpi_config",
    benchmarksTable: "campaign_benchmarks",
  },
  adset: {
    idColumn: "adset_id",
    daysTable: ADSET_DAYS.table,
    kpiTable: "adset_kpi_config",
    benchmarksTable: "adset_benchmarks",
  },
};

export const isLevel = (level) => ["campaign", "adset"].includes(level);

// The numbers a campaign, ad set or ad can be judged by
export const KPI_NAMES = [
  "cost_per_result", "results_per_day", "ctr", "cpm", "frequency", "roas", "conversion_rate",
  "search_impression_share",
];

export const KPI_COLUMNS = "primary_kpi, primary_direction, secondary_kpis, min_results, last_goal_change_at";

export const BENCHMARK_COLUMNS = `id, campaign_id, mode, method, window_days, lookback_days, min_results, values,
  best_windows, status, reason, agreed_with, agreed_on, auto_advance, suggest_updates, needs_review,
  new_best_dismissed_until, created_at`;

// A stored benchmark as the app shows it. A best period that can't be read is left out
export const toBenchmark = (row) => ({
  ...row,
  best_windows: row.best_windows.map(readBestWindow).filter(Boolean),
});

// The campaign that a campaign or ad set belongs to, from its stored days. Null when it has no days,
// or when the user may not see them
export async function getCampaignId(supabase, level, adAccountId, itemId) {
  const { idColumn, daysTable } = LEVELS[level];
  const { data } = await supabase
    .from(daysTable)
    .select("campaign_id")
    .match({ ad_account_id: adAccountId, [idColumn]: itemId })
    .order("metric_date", { ascending: false })
    .limit(1)
    .maybeSingle()
    .throwOnError();
  return data?.campaign_id ?? null;
}
