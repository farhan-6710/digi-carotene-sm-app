import {
  mapAdInsightToInsert,
  mapAdsetInsightToInsert,
  mapCampaignInsightToInsert,
} from "@/services/growth/metaAdInsightMappers";

export function buildCampaignLookups(campaigns) {
  const statusByCampaignId = new Map(
    campaigns.map((campaign) => [campaign.id, campaign.status ?? ""]),
  );
  const objectiveByCampaignId = new Map(
    campaigns.map((campaign) => [campaign.id, campaign.objective ?? null]),
  );
  return { statusByCampaignId, objectiveByCampaignId };
}

/** Maps one date chunk of campaign / ad set / ad insights to insert rows (rows without ids are skipped). */
export function mapAdChunkInsights(insights, statusByCampaignId, objectiveByCampaignId) {
  const { campaignInsights, adsetInsights, adInsights } = insights;
  const campaignRows = [];
  const adsetRows = [];
  const adRows = [];

  for (const insight of campaignInsights) {
    const row = mapCampaignInsightToInsert(
      insight,
      statusByCampaignId,
      objectiveByCampaignId,
    );
    if (row) campaignRows.push(row);
  }

  for (const insight of adsetInsights) {
    const row = mapAdsetInsightToInsert(insight);
    if (row) adsetRows.push(row);
  }

  for (const insight of adInsights) {
    const row = mapAdInsightToInsert(insight);
    if (row) adRows.push(row);
  }

  return { campaignRows, adsetRows, adRows };
}
