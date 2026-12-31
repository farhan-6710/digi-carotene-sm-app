import { getAllRows } from "../lib/getAllRows";
import { AD_DAYS, ADSET_DAYS, getDays } from "../lib/results/resultsDays";
import { getSpendNeighbors } from "../lib/results/spendNeighbors";

const COLUMNS = `adset_id, campaign_id, adset_name, status, performance_goal, location_summary, age_summary,
  custom_targeting_summary, detailed_targeting_summary, placements_summary`;

// Get everything on the page of one ad set: the ad set, its days (newest first), its ads with their days,
// and the ad sets before and after it in the same campaign
export async function getAdset(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, adset_id: req.params.adsetId };

  const { data: adset } = await supabase
    .from("dc_growth_adsets")
    .select(COLUMNS)
    .match(filters)
    .maybeSingle()
    .throwOnError();
  if (!adset) return res.status(404).json({ error: "Ad set not found." });

  const [adset_days, ads, ad_days, neighbors] = await Promise.all([
    getDays(supabase, ADSET_DAYS, filters, { newestFirst: true }),
    getAllRows(supabase.from("dc_growth_ads").select("ad_id, ad_name, status").match(filters).order("id")),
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
