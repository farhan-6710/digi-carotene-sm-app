import { replaceAdCampaignMetricsForAccount } from "@/services/growth/adCampaignMetricsService";
import { replaceAdMetricsForAccount } from "@/services/growth/adMetricsService";
import { replaceAdsForAccount } from "@/services/growth/adsService";
import { replaceAdsetMetricsForAccount } from "@/services/growth/adsetMetricsService";
import { replaceAdsetsForAccount } from "@/services/growth/adsetsService";
import { touchAdAccountLastSynced } from "@/services/growth/accountSyncService";

/** Replaces masters and daily metrics for the window, then marks the account synced (Meta and Google backfills). */
export async function saveAdBackfillRows(adAccountId, fromDate, toDate, rows) {
  await Promise.all([
    replaceAdsetsForAccount(adAccountId, rows.adsetMasterRows),
    replaceAdsForAccount(adAccountId, rows.adMasterRows),
    replaceAdCampaignMetricsForAccount(adAccountId, fromDate, toDate, rows.campaignRows),
    replaceAdsetMetricsForAccount(adAccountId, fromDate, toDate, rows.adsetRows),
    replaceAdMetricsForAccount(adAccountId, fromDate, toDate, rows.adRows),
  ]);

  await touchAdAccountLastSynced(adAccountId);
}
