import { cleanMetaId } from "./accountIds";
import { ADS_VERSION, getAllFromMeta } from "./callMeta";
import { getSyncDays, splitDays } from "./resultsDates";
import { toAd, toAdDay, toAdset, toAdsetDay, toCampaignDay } from "./metaAdRows";
import { saveAdRows } from "./saveRows";

const NUMBERS = "spend,impressions,reach,clicks,cpm,frequency,results,actions";
const DAY_FIELDS = {
  campaign: `campaign_id,campaign_name,${NUMBERS}`,
  adset: `adset_id,adset_name,campaign_id,${NUMBERS}`,
  ad: `ad_id,ad_name,adset_id,campaign_id,${NUMBERS}`,
};
const ADSET_FIELDS =
  "id,name,campaign_id,status,optimization_goal,targeting,publisher_platforms,facebook_positions,instagram_positions";
const AD_FIELDS = "id,name,adset_id,campaign_id,status,creative{thumbnail_url,body,title}";

const isRow = (row) => row !== null;

// Loads the last 90 days of a Meta ad account, then saves them.
// `signal` stops it until saving starts, and `onStep(completed, total, label)` tells how far it is
export async function syncMetaAds(supabase, account, { key, signal, onStep }) {
  const adAccountId = cleanMetaId(account.ad_account_id);
  const days = getSyncDays();
  const parts = splitDays(days);
  const total = parts.length + 1;
  const getList = (name, params) => getAllFromMeta(ADS_VERSION, `${adAccountId}/${name}`, params, { key, signal });

  // The numbers per day of all campaigns, ad sets or ads
  const getDays = (level, { from, to }) =>
    getList("insights", {
      fields: DAY_FIELDS[level],
      time_range: JSON.stringify({ since: from, until: to }),
      time_increment: "1",
      level,
      use_unified_attribution_setting: "true",
    });

  onStep(0, total, "Loading campaigns and ads…");
  const campaigns = await getList("campaigns", { fields: "id,name,status,objective", limit: "100" });
  const [adsets, ads] = await Promise.all([
    getList("adsets", { fields: ADSET_FIELDS, limit: "100" }),
    getList("ads", { fields: AD_FIELDS, limit: "100" }),
  ]);
  onStep(1, total, "Pulling the last 90 days of ad results…");

  const campaignDays = [];
  const adsetDays = [];
  const adDays = [];
  for (const [index, part] of parts.entries()) {
    const [byCampaign, byAdset, byAd] = await Promise.all([
      getDays("campaign", part),
      getDays("adset", part),
      getDays("ad", part),
    ]);
    campaignDays.push(...byCampaign.map((day) => toCampaignDay(day, campaigns)).filter(isRow));
    adsetDays.push(...byAdset.map(toAdsetDay).filter(isRow));
    adDays.push(...byAd.map(toAdDay).filter(isRow));
    onStep(index + 2, total, "Pulling the last 90 days of ad results…");
  }

  // From here on it is finished, even when the user cancels
  signal.throwIfAborted();
  await saveAdRows(supabase, account.id, days, {
    adsets: adsets.map(toAdset).filter(isRow),
    ads: ads.map(toAd).filter(isRow),
    campaignDays,
    adsetDays,
    adDays,
  });
  onStep(total, total, "All set — finishing up…");
}
