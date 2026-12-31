import { AD_DAYS, ADSET_DAYS, CAMPAIGN_DAYS, getDays } from "../lib/results/resultsDays";
import { getSavedLearning } from "../lib/results/savedLearning";

const NEWEST_FIRST = { newestFirst: true };

const hasNothing = (days, saved) => !days.length && Object.values(saved).every((value) => value === null);

// Get everything on the learning tab of a campaign. The days are newest first
export async function getCampaignLearning(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const campaign_id = req.params.campaignId;
  const filters = { ad_account_id, campaign_id };
  const [days, saved] = await Promise.all([
    getDays(supabase, CAMPAIGN_DAYS, filters, NEWEST_FIRST),
    getSavedLearning(supabase, { ad_account_id, level: "campaign", item_id: campaign_id }),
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
  const { ad_account_id } = req.query;
  const adset_id = req.params.adsetId;
  const filters = { ad_account_id, adset_id };
  const [days, saved, { data: adset }] = await Promise.all([
    getDays(supabase, ADSET_DAYS, filters, NEWEST_FIRST),
    getSavedLearning(supabase, { ad_account_id, level: "adset", item_id: adset_id }),
    supabase.from("dc_growth_adsets").select("adset_name, performance_goal").match(filters).maybeSingle().throwOnError(),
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

// Get everything on the learning tab of an ad. An ad has no benchmarks of its own.
// Its goal is the one of its ad set
export async function getAdLearning(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, ad_id: req.params.adId };
  const [days, { data: ad }] = await Promise.all([
    getDays(supabase, AD_DAYS, filters, NEWEST_FIRST),
    supabase.from("dc_growth_ads").select("adset_id, ad_name").match(filters).maybeSingle().throwOnError(),
  ]);
  if (!ad && !days.length) return res.status(404).json({ error: "Ad not found." });

  const { data: adset } = await supabase
    .from("dc_growth_adsets")
    .select("performance_goal")
    .match({ ad_account_id, adset_id: ad?.adset_id ?? days[0].adset_id })
    .maybeSingle()
    .throwOnError();
  res.json({
    name: ad?.ad_name ?? days[0]?.ad_name ?? "Ad",
    status: "Active",
    objective: adset?.performance_goal ?? null,
    days,
    active_benchmark: null,
    pending_benchmark: null,
  });
}
