import { AD_BACKFILL_DAYS } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { getAdAccBackfillMetaRange } from "@/features/growth-and-analytics/utils/campaigns/adAccBackfillWindow";
import { googleAdsDateFilter } from "@/features/growth-and-analytics/utils/campaigns/googleAdsMetricMap";
import {
  assertBackfillNotAborted,
  type BackfillProgressOptions,
  reportBackfillProgress,
} from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { saveAdBackfillRows } from "@/services/growth/adBackfillSaveService";
import { openGoogleAdsSessionForAccount } from "@/services/growth/googleAdAccountCredsService";
import {
  searchGoogleAdGroupAndAdMetrics,
  searchGoogleAdMasters,
  searchGoogleCampaignMetrics,
} from "@/services/growth/googleAdBackfillQueries";
import {
  mapGoogleAdGroupMetricRows,
  mapGoogleAdMetricRows,
} from "@/services/growth/googleAdsAdMetricMappers";
import { mapGoogleCampaignMetricRows } from "@/services/growth/googleAdsCampaignMetricMappers";
import {
  mapGoogleAdGroupMasters,
  mapGoogleAdMasters,
} from "@/services/growth/googleAdsMasterMappers";

/**
 * Browser TypeScript 90-day Google Ads backfill (same window as Meta).
 * Replaces the old Hostinger PHP Google sync script.
 */
export async function runGoogleAdBackfill(
  adAccountRowId: string,
  days: number = AD_BACKFILL_DAYS,
  options?: BackfillProgressOptions,
): Promise<number> {
  assertBackfillNotAborted(options?.signal);

  void days;
  const range = getAdAccBackfillMetaRange();
  const fromDate = range.from;
  const toDate = range.to;
  const dateFilter = googleAdsDateFilter(fromDate, toDate);
  const total = 5;

  reportBackfillProgress(options, {
    completed: 0,
    total,
    label: "Connecting to Google Ads…",
  });

  const session = await openGoogleAdsSessionForAccount(adAccountRowId);
  assertBackfillNotAborted(options?.signal);

  reportBackfillProgress(options, {
    completed: 1,
    total,
    label: "Loading campaigns and ads…",
  });

  const [adGroupMasters, adMasters] = await searchGoogleAdMasters(session);
  assertBackfillNotAborted(options?.signal);

  const adsetMasterRows = mapGoogleAdGroupMasters(adGroupMasters);
  const adMasterRows = mapGoogleAdMasters(adMasters);

  reportBackfillProgress(options, {
    completed: 2,
    total,
    label: "Pulling the last 90 days of campaign results…",
  });

  const campaignRowsRaw = await searchGoogleCampaignMetrics(session, dateFilter);
  assertBackfillNotAborted(options?.signal);

  const campaignRows = mapGoogleCampaignMetricRows(campaignRowsRaw, toDate);

  reportBackfillProgress(options, {
    completed: 3,
    total,
    label: "Pulling ad group and ad results…",
  });

  const [adGroupRowsRaw, adRowsRaw] = await searchGoogleAdGroupAndAdMetrics(session, dateFilter);
  assertBackfillNotAborted(options?.signal);

  const adsetRows = mapGoogleAdGroupMetricRows(adGroupRowsRaw, toDate);
  const adRows = mapGoogleAdMetricRows(adRowsRaw, toDate);

  reportBackfillProgress(options, {
    completed: 4,
    total,
    label: "Saving results…",
  });

  await saveAdBackfillRows(adAccountRowId, fromDate, toDate, {
    adsetMasterRows,
    adMasterRows,
    campaignRows,
    adsetRows,
    adRows,
  });

  reportBackfillProgress(options, {
    completed: total,
    total,
    label: "All set — finishing up…",
  });

  return campaignRows.length + adsetRows.length + adRows.length;
}

/** Connect / Refetch entry — same API as the old PHP trigger. */
export async function triggerGoogleAdAccountBackfill(
  adAccountRowId: string,
  days: number = AD_BACKFILL_DAYS,
  options?: BackfillProgressOptions,
): Promise<void> {
  await runGoogleAdBackfill(adAccountRowId, days, options);
}
