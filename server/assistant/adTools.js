import { getAllRows } from "../lib/getAllRows";
import { AD_DAYS, ADSET_DAYS, getDays } from "../lib/results/resultsDays";
import { findAdProblem, MAX_RESULTS, text, withAdAccount } from "./toolValues";
import { getDayTotals, getRecentDays } from "./totals";

// The ad sets of a campaign, by name
export async function listAdsets({ supabase, paths }, args) {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) return { error: "ad_account_id and campaign_id are required." };
  const problem = findAdProblem({ adAccountId });
  if (problem) return { error: problem };

  const query = supabase.from("dc_growth_adsets").select("adset_id, adset_name, status");
  const filters = { ad_account_id: adAccountId, campaign_id: campaignId };
  const adsets = await getAllRows(query.match(filters).order("adset_name").order("id"));
  return {
    adsets: adsets.slice(0, MAX_RESULTS).map((adset) => ({
      adsetId: adset.adset_id,
      name: adset.adset_name,
      status: adset.status ?? "Active",
      link: withAdAccount(`${paths.adsPath}/${campaignId}/adsets/${adset.adset_id}`, adAccountId),
    })),
    total: adsets.length,
  };
}

// The totals and the newest days of one ad set. It needs no row of its own
export async function getAdsetPerformance({ supabase }, args) {
  const adAccountId = text(args, "ad_account_id");
  const adsetId = text(args, "adset_id");
  if (!adAccountId || !adsetId) return { error: "ad_account_id and adset_id are required." };
  const from = text(args, "from");
  const to = text(args, "to");
  const problem = findAdProblem({ adAccountId, from, to });
  if (problem) return { error: problem };

  const filters = { ad_account_id: adAccountId, adset_id: adsetId };
  const days = await getDays(supabase, ADSET_DAYS, filters, { from, to, newestFirst: true });
  if (!days.length) {
    return { adsetId, totals: null, message: "No synced daily metrics for this ad set in that range." };
  }
  return {
    adsetId,
    name: days[0].adset_name,
    campaignId: days[0].campaign_id,
    from: from ?? null,
    to: to ?? null,
    totals: getDayTotals(days),
    recentDays: getRecentDays(days),
  };
}

// The ads of an ad set, by name
export async function listAds({ supabase }, args) {
  const adAccountId = text(args, "ad_account_id");
  const adsetId = text(args, "adset_id");
  if (!adAccountId || !adsetId) return { error: "ad_account_id and adset_id are required." };
  const problem = findAdProblem({ adAccountId });
  if (problem) return { error: problem };

  const query = supabase.from("dc_growth_ads").select("ad_id, campaign_id, ad_name, status");
  const filters = { ad_account_id: adAccountId, adset_id: adsetId };
  const ads = await getAllRows(query.match(filters).order("ad_name").order("id"));
  return {
    ads: ads.slice(0, MAX_RESULTS).map((ad) => ({
      adId: ad.ad_id,
      name: ad.ad_name,
      status: ad.status ?? "Active",
      campaignId: ad.campaign_id,
    })),
    total: ads.length,
  };
}

// The totals and the newest days of one ad. It needs no row of its own
export async function getAdPerformance({ supabase }, args) {
  const adAccountId = text(args, "ad_account_id");
  const adId = text(args, "ad_id");
  if (!adAccountId || !adId) return { error: "ad_account_id and ad_id are required." };
  const from = text(args, "from");
  const to = text(args, "to");
  const problem = findAdProblem({ adAccountId, from, to });
  if (problem) return { error: problem };

  const filters = { ad_account_id: adAccountId, ad_id: adId };
  const days = await getDays(supabase, AD_DAYS, filters, { from, to, newestFirst: true });
  if (!days.length) return { adId, totals: null, message: "No synced daily metrics for this ad in that range." };
  return {
    adId,
    name: days[0].ad_name,
    campaignId: days[0].campaign_id,
    adsetId: days[0].adset_id,
    from: from ?? null,
    to: to ?? null,
    totals: getDayTotals(days),
    recentDays: getRecentDays(days),
  };
}
