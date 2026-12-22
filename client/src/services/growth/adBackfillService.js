import { getAdAccBackfillMetaRange } from "@/features/growth-and-analytics/utils/campaigns/adAccBackfillWindow";
import { getMetaInsightChunksForSpan } from "@/features/growth-and-analytics/utils/meta/metaInsightChunks";
import {
  assertBackfillNotAborted,
  reportBackfillProgress,
} from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { saveAdBackfillRows } from "@/services/growth/adBackfillSaveService";
import { buildCampaignLookups, mapAdChunkInsights } from "@/services/growth/metaAdChunkMappers";
import {
  fetchAdCampaignStatuses,
  fetchAdDailyInsights,
} from "@/services/growth/metaAdInsightsService";
import { mapMetaAdsetToInsert, mapMetaAdToInsert } from "@/services/growth/metaAdMasterMappers";
import { fetchAdMasters, fetchAdsetMasters } from "@/services/growth/metaAdMastersService";

export async function runAdBackfill(adAccountId, metaAdAccountId, options) {
  assertBackfillNotAborted(options?.signal);

  const range = getAdAccBackfillMetaRange();
  const chunks = getMetaInsightChunksForSpan(range.from, range.to);
  // 1 step for campaigns/ad sets/ads list + one step per date chunk.
  const total = chunks.length + 1;

  reportBackfillProgress(options, {
    completed: 0,
    total,
    label: "Loading campaigns and ads…",
  });

  const campaigns = await fetchAdCampaignStatuses(metaAdAccountId);
  assertBackfillNotAborted(options?.signal);

  const { statusByCampaignId, objectiveByCampaignId } = buildCampaignLookups(campaigns);

  const [adsetMasters, adMasters] = await Promise.all([
    fetchAdsetMasters(metaAdAccountId),
    fetchAdMasters(metaAdAccountId),
  ]);
  assertBackfillNotAborted(options?.signal);

  const adsetMasterRows = adsetMasters
    .map(mapMetaAdsetToInsert)
    .filter((row) => row != null);
  const adMasterRows = adMasters
    .map(mapMetaAdToInsert)
    .filter((row) => row != null);

  reportBackfillProgress(options, {
    completed: 1,
    total,
    label: "Pulling the last 90 days of ad results…",
  });

  const campaignRows = [];
  const adsetRows = [];
  const adRows = [];

  for (let index = 0; index < chunks.length; index += 1) {
    assertBackfillNotAborted(options?.signal);
    const chunk = chunks[index];
    const [campaignInsights, adsetInsights, adInsights] = await Promise.all([
      fetchAdDailyInsights(metaAdAccountId, chunk, "campaign"),
      fetchAdDailyInsights(metaAdAccountId, chunk, "adset"),
      fetchAdDailyInsights(metaAdAccountId, chunk, "ad"),
    ]);

    const chunkRows = mapAdChunkInsights(
      { campaignInsights, adsetInsights, adInsights },
      statusByCampaignId,
      objectiveByCampaignId,
    );
    campaignRows.push(...chunkRows.campaignRows);
    adsetRows.push(...chunkRows.adsetRows);
    adRows.push(...chunkRows.adRows);

    reportBackfillProgress(options, {
      completed: index + 2,
      total,
      label: "Pulling the last 90 days of ad results…",
    });
  }

  assertBackfillNotAborted(options?.signal);

  await saveAdBackfillRows(adAccountId, range.from, range.to, {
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

export async function rerunAdBackfillForAccount(adAccountId, metaAdAccountId, options) {
  return runAdBackfill(adAccountId, metaAdAccountId, options);
}
