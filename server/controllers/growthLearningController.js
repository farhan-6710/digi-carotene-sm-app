import { AD_DAYS, ADSET_DAYS, CAMPAIGN_DAYS, getDays } from "../lib/growthDays";
import { BENCHMARK_COLUMNS, KPI_COLUMNS, LEVELS, toBenchmark } from "../lib/learningLevels";

const NEWEST_FIRST = { newestFirst: true };

// The newest benchmark with this status, or null
async function getNewestBenchmark(supabase, table, filters) {
  const { data } = await supabase
    .from(table)
    .select(BENCHMARK_COLUMNS)
    .match(filters)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(1)
    .maybeSingle()
    .throwOnError();
  return data ? toBenchmark(data) : null;
}

// Get what was saved for a campaign or ad set: its KPI settings, its active benchmark and the one that waits
// for approval. Each is null when there is none
async function getSavedLearning(supabase, level, filters) {
  const { kpiTable, benchmarksTable } = LEVELS[level];
  const [kpis, active_benchmark, pending_benchmark] = await Promise.all([
    supabase.from(kpiTable).select(KPI_COLUMNS).match(filters).maybeSingle().throwOnError(),
    getNewestBenchmark(supabase, benchmarksTable, { ...filters, status: "active" }),
    getNewestBenchmark(supabase, benchmarksTable, { ...filters, status: "pending" }),
  ]);
  return { kpi_config: kpis.data, active_benchmark, pending_benchmark };
}

const hasNothing = (days, saved) => !days.length && Object.values(saved).every((value) => value === null);

// Get everything on the learning tab of a campaign. The days are newest first
export async function getCampaignLearning(req, res) {
  const { supabase } = res.locals;
  const filters = { ad_account_id: req.query.ad_account_id, campaign_id: req.params.campaignId };
  const [days, saved] = await Promise.all([
    getDays(supabase, CAMPAIGN_DAYS, filters, NEWEST_FIRST),
    getSavedLearning(supabase, "campaign", filters),
  ]);
  if (hasNothing(days, saved)) return res.status(404).json({ error: "Campaign not found." });

  const [latest] = days;
  res.json({
    name: latest?.campaign_name ?? "",
    status: latest?.status ?? "Active",
    objective: latest?.objective ?? null,
    days,
    ...saved,
  });
}

// Get everything on the learning tab of an ad set. Without a row of its own, its name comes from its days
export async function getAdsetLearning(req, res) {
  const { supabase } = res.locals;
  const filters = { ad_account_id: req.query.ad_account_id, adset_id: req.params.adsetId };
  const [days, saved, { data: adset }] = await Promise.all([
    getDays(supabase, ADSET_DAYS, filters, NEWEST_FIRST),
    getSavedLearning(supabase, "adset", filters),
    supabase.from("growth_ad_adsets").select("adset_name, performance_goal").match(filters).maybeSingle().throwOnError(),
  ]);
  if (!adset && hasNothing(days, saved)) return res.status(404).json({ error: "Ad set not found." });

  res.json({
    name: adset?.adset_name ?? days[0]?.adset_name ?? "Ad set",
    status: "Active",
    objective: adset?.performance_goal ?? null,
    days,
    ...saved,
  });
}

// Get everything on the learning tab of an ad. An ad has no KPI settings and no benchmarks of its own.
// Its goal is the one of its ad set
export async function getAdLearning(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, ad_id: req.params.adId };
  const [days, { data: ad }] = await Promise.all([
    getDays(supabase, AD_DAYS, filters, NEWEST_FIRST),
    supabase.from("growth_ad_ad").select("adset_id, ad_name").match(filters).maybeSingle().throwOnError(),
  ]);
  if (!ad && !days.length) return res.status(404).json({ error: "Ad not found." });

  const { data: adset } = await supabase
    .from("growth_ad_adsets")
    .select("performance_goal")
    .match({ ad_account_id, adset_id: ad?.adset_id ?? days[0].adset_id })
    .maybeSingle()
    .throwOnError();
  res.json({
    name: ad?.ad_name ?? days[0]?.ad_name ?? "Ad",
    status: "Active",
    objective: adset?.performance_goal ?? null,
    days,
    kpi_config: null,
    active_benchmark: null,
    pending_benchmark: null,
  });
}
