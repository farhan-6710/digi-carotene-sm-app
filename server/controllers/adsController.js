import { AD_DAYS, getDays } from "../lib/results/resultsDays";
import { getSpendNeighbors } from "../lib/results/spendNeighbors";

const COLUMNS = "ad_id, adset_id, campaign_id, ad_name, status, thumbnail_url, primary_text, headline";

// Get everything on the page of one ad: the ad, its days (newest first), and the ads before and after it
// in the same ad set
export async function getAd(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, ad_id: req.params.adId };

  const { data: ad } = await supabase.from("dc_growth_ads").select(COLUMNS).match(filters).maybeSingle().throwOnError();
  if (!ad) return res.status(404).json({ error: "Ad not found." });

  const [ad_days, neighbors] = await Promise.all([
    getDays(supabase, AD_DAYS, filters, { newestFirst: true }),
    getSpendNeighbors(supabase, {
      table: AD_DAYS.table,
      idColumn: "ad_id",
      id: req.params.adId,
      filters: { ad_account_id, adset_id: ad.adset_id },
    }),
  ]);
  res.json({ ad, ad_days, ...neighbors });
}
