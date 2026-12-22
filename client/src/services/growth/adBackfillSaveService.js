import { DB } from "@/services/db";
import { touchAdAccountLastSynced } from "@/services/growth/accountSyncService";
import { toInsertRow as toCampaignDayRow } from "@/services/growth/adCampaignMetricMappers";
import { toInsertRow as toAdRow } from "@/services/growth/adMappers";
import { toInsertRow as toAdDayRow } from "@/services/growth/adMetricMappers";
import { replaceAccountRows } from "@/services/growth/adRowsService";
import { toInsertRow as toAdsetRow } from "@/services/growth/adsetMappers";
import { toInsertRow as toAdsetDayRow } from "@/services/growth/adsetMetricMappers";

/** Replaces masters and daily metrics for the window, then marks the account synced (Meta and Google backfills). */
export async function saveAdBackfillRows(adAccountId, fromDate, toDate, rows) {
  const days = { from: fromDate, to: toDate };
  const toRows = (list, toRow) => list.map((row) => toRow(adAccountId, row));

  await Promise.all([
    replaceAccountRows(DB.GROWTH_AD_ADSETS, adAccountId, toRows(rows.adsetMasterRows, toAdsetRow)),
    replaceAccountRows(DB.GROWTH_AD_AD, adAccountId, toRows(rows.adMasterRows, toAdRow)),
    replaceAccountRows(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS, adAccountId, toRows(rows.campaignRows, toCampaignDayRow), days),
    replaceAccountRows(DB.GROWTH_AD_ADSET_DAILY_METRICS, adAccountId, toRows(rows.adsetRows, toAdsetDayRow), days),
    replaceAccountRows(DB.GROWTH_AD_DAILY_METRICS, adAccountId, toRows(rows.adRows, toAdDayRow), days),
  ]);

  await touchAdAccountLastSynced(adAccountId);
}
