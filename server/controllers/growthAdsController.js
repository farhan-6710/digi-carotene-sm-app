import { getAllRows } from "../lib/getAllRows";
import { AD_DAYS, getDays } from "../lib/growthDays";
import { getSpendNeighbors } from "../lib/spendNeighbors";

const COLUMNS = "ad_id, adset_id, campaign_id, ad_name, status, thumbnail_url, primary_text, headline";

// Get the ads of one ad set, by name
export async function getAds(req, res) {
  const { ad_account_id, adset_id } = req.query;
  if (!adset_id) return res.status(400).json({ error: "Pick an ad set." });

  const query = res.locals.supabase.from("growth_ad_ad").select("ad_id, campaign_id, ad_name, status");
  res.json(await getAllRows(query.match({ ad_account_id, adset_id }).order("ad_name").order("id")));
}

// Get everything on the page of one ad: the ad, its days (newest first), and the ads before and after it
// in the same ad set
export async function getAd(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, ad_id: req.params.adId };

  const { data: ad } = await supabase.from("growth_ad_ad").select(COLUMNS).match(filters).maybeSingle().throwOnError();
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

// Get only the days of one ad, newest first. Empty when there are none
export async function getAdDays(req, res) {
  const filters = { ad_account_id: req.query.ad_account_id, ad_id: req.params.adId };
  res.json(await getDays(res.locals.supabase, AD_DAYS, filters, { newestFirst: true }));
}
