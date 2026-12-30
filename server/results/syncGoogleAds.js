import { getGoogleIds } from "./accountIds";
import { searchGoogle, signInToGoogle } from "./callGoogle";
import { toAd, toAdDay, toAdset, toAdsetDay, toCampaignDay } from "./googleAdRows";
import { getSyncDays } from "./resultsDates";
import { saveAdRows } from "./saveRows";

const ADSETS_QUERY = `SELECT campaign.id, ad_group.id, ad_group.name, ad_group.status FROM ad_group
  WHERE ad_group.status != 'REMOVED'`;
const ADS_QUERY = `SELECT campaign.id, ad_group.id, ad_group_ad.ad.id, ad_group_ad.ad.name, ad_group_ad.status
  FROM ad_group_ad WHERE ad_group_ad.status != 'REMOVED'`;

const NUMBERS = `segments.date, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions,
  metrics.average_cpm`;
const CAMPAIGN_DAYS_QUERY = `SELECT campaign.id, campaign.name, campaign.status, campaign.advertising_channel_type,
  metrics.conversions_value, ${NUMBERS} FROM campaign`;
const ADSET_DAYS_QUERY = `SELECT campaign.id, ad_group.id, ad_group.name, ${NUMBERS} FROM ad_group`;
const AD_DAYS_QUERY = `SELECT campaign.id, ad_group.id, ad_group_ad.ad.id, ad_group_ad.ad.name, ${NUMBERS}
  FROM ad_group_ad`;

const TOTAL = 5;
const isRow = (row) => row !== null;

// Loads the last 90 days of a Google ad account, then saves them.
// `signal` stops it until saving starts, and `onStep(completed, total, label)` tells how far it is
export async function syncGoogleAds(supabase, account, { key, signal, onStep }) {
  const days = getSyncDays();
  const inDays = `WHERE segments.date BETWEEN '${days.from}' AND '${days.to}'`;
  const toDays = (rows, toRow) => rows.map((row) => toRow(row, days.to)).filter(isRow);

  onStep(0, TOTAL, "Connecting to Google Ads…");
  const ids = getGoogleIds(account);
  const token = await signInToGoogle(key, signal);
  const search = (query) => searchGoogle({ token, ...ids, signal }, query);

  onStep(1, TOTAL, "Loading campaigns and ads…");
  const [adsets, ads] = await Promise.all([search(ADSETS_QUERY), search(ADS_QUERY)]);

  onStep(2, TOTAL, "Pulling the last 90 days of campaign results…");
  const byCampaign = await search(`${CAMPAIGN_DAYS_QUERY} ${inDays}`);

  onStep(3, TOTAL, "Pulling ad group and ad results…");
  const [byAdset, byAd] = await Promise.all([
    search(`${ADSET_DAYS_QUERY} ${inDays}`),
    search(`${AD_DAYS_QUERY} ${inDays}`),
  ]);

  // From here on it is finished, even when the user cancels
  signal.throwIfAborted();
  onStep(4, TOTAL, "Saving results…");
  await saveAdRows(supabase, account.id, days, {
    adsets: adsets.map(toAdset).filter(isRow),
    ads: ads.map(toAd).filter(isRow),
    campaignDays: toDays(byCampaign, toCampaignDay),
    adsetDays: toDays(byAdset, toAdsetDay),
    adDays: toDays(byAd, toAdDay),
  });
  onStep(TOTAL, TOTAL, "All set — finishing up…");
}
