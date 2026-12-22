import { getAllRows } from "../lib/getAllRows";
import { AD_DAYS, ADSET_DAYS, getDays } from "../lib/growthDays";
import { getSpendNeighbors } from "../lib/spendNeighbors";

const COLUMNS = `adset_id, campaign_id, adset_name, status, performance_goal, location_summary, age_summary,
  custom_targeting_summary, detailed_targeting_summary, placements_summary`;

// Get the ad sets of one campaign, by name
export async function getAdsets(req, res) {
  const { ad_account_id, campaign_id } = req.query;
  if (!campaign_id) return res.status(400).json({ error: "Pick a campaign." });

  const query = res.locals.supabase.from("growth_ad_adsets").select("adset_id, adset_name, status");
  res.json(await getAllRows(query.match({ ad_account_id, campaign_id }).order("adset_name").order("id")));
}

// Get everything on the page of one ad set: the ad set, its days (newest first), its ads with their days,
// and the ad sets before and after it in the same campaign
export async function getAdset(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, adset_id: req.params.adsetId };

  const { data: adset } = await supabase
    .from("growth_ad_adsets")
    .select(COLUMNS)
    .match(filters)
    .maybeSingle()
    .throwOnError();
  if (!adset) return res.status(404).json({ error: "Ad set not found." });

  const [adset_days, ads, ad_days, neighbors] = await Promise.all([
    getDays(supabase, ADSET_DAYS, filters, { newestFirst: true }),
    getAllRows(supabase.from("growth_ad_ad").select("ad_id, ad_name, status").match(filters).order("id")),
    getDays(supabase, AD_DAYS, filters),
    getSpendNeighbors(supabase, {
      table: ADSET_DAYS.table,
      idColumn: "adset_id",
      id: req.params.adsetId,
      filters: { ad_account_id, campaign_id: adset.campaign_id },
    }),
  ]);
  res.json({ adset, adset_days, ads, ad_days, ...neighbors });
}

// Get only the days of one ad set, newest first. Empty when there are none
export async function getAdsetDays(req, res) {
  const filters = { ad_account_id: req.query.ad_account_id, adset_id: req.params.adsetId };
  res.json(await getDays(res.locals.supabase, ADSET_DAYS, filters, { newestFirst: true }));
}
