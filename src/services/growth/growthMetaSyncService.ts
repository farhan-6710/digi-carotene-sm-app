import { clearAdCampaignMetricsForAccount } from "@/services/growth/adCampaignMetricsService";
import { clearAdMetricsForAccount } from "@/services/growth/adMetricsService";
import { clearAdsetMetricsForAccount } from "@/services/growth/adsetMetricsService";
import { clearAdsForAccount } from "@/services/growth/adsService";
import { clearAdsetsForAccount } from "@/services/growth/adsetsService";
import { clearPastPostsForOrganicAccount } from "@/services/growth/pastPostsMetricsMutationsService";

/** Clears stored post metrics after a token refresh (re-backfill runs separately). */
export async function clearOrganicCachedMetrics(accountId: string): Promise<void> {
  await clearPastPostsForOrganicAccount(accountId);
}

export async function clearAdCachedMetrics(adAccountId: string): Promise<void> {
  await Promise.all([
    clearAdCampaignMetricsForAccount(adAccountId),
    clearAdsetMetricsForAccount(adAccountId),
    clearAdMetricsForAccount(adAccountId),
    clearAdsetsForAccount(adAccountId),
    clearAdsForAccount(adAccountId),
  ]);
}
