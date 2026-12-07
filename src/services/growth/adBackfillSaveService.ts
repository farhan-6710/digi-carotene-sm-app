import type { AdCampaignMetricInsert } from "@/services/growth/adCampaignMetricMappers";
import { replaceAdCampaignMetricsForAccount } from "@/services/growth/adCampaignMetricsService";
import type { AdMasterInsert } from "@/services/growth/adMappers";
import type { AdMetricInsert } from "@/services/growth/adMetricMappers";
import { replaceAdMetricsForAccount } from "@/services/growth/adMetricsService";
import { replaceAdsForAccount } from "@/services/growth/adsService";
import type { AdsetMasterInsert } from "@/services/growth/adsetMappers";
import type { AdsetMetricInsert } from "@/services/growth/adsetMetricMappers";
import { replaceAdsetMetricsForAccount } from "@/services/growth/adsetMetricsService";
import { replaceAdsetsForAccount } from "@/services/growth/adsetsService";
import { touchAdAccountLastSynced } from "@/services/growth/campaignLearningService";

export type AdBackfillRows = {
  adsetMasterRows: AdsetMasterInsert[];
  adMasterRows: AdMasterInsert[];
  campaignRows: AdCampaignMetricInsert[];
  adsetRows: AdsetMetricInsert[];
  adRows: AdMetricInsert[];
};

/** Replaces masters and daily metrics for the window, then marks the account synced (Meta and Google backfills). */
export async function saveAdBackfillRows(
  adAccountId: string,
  fromDate: string,
  toDate: string,
  rows: AdBackfillRows,
): Promise<void> {
  await Promise.all([
    replaceAdsetsForAccount(adAccountId, rows.adsetMasterRows),
    replaceAdsForAccount(adAccountId, rows.adMasterRows),
    replaceAdCampaignMetricsForAccount(adAccountId, fromDate, toDate, rows.campaignRows),
    replaceAdsetMetricsForAccount(adAccountId, fromDate, toDate, rows.adsetRows),
    replaceAdMetricsForAccount(adAccountId, fromDate, toDate, rows.adRows),
  ]);

  await touchAdAccountLastSynced(adAccountId);
}
