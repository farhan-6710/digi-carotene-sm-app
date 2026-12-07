import { type AdCampaignMetricInsert } from "@/services/growth/adCampaignMetricMappers";
import { type AdMetricInsert } from "@/services/growth/adMetricMappers";
import { type AdsetMetricInsert } from "@/services/growth/adsetMetricMappers";
import {
  mapAdInsightToInsert,
  mapAdsetInsightToInsert,
  mapCampaignInsightToInsert,
} from "@/services/growth/metaAdInsightMappers";
import type { AdCampaignStatus, AdHierarchyInsight } from "@/services/growth/metaAdInsightsService";

export function buildCampaignLookups(campaigns: AdCampaignStatus[]) {
  const statusByCampaignId = new Map(
    campaigns.map((campaign) => [campaign.id, campaign.status ?? ""]),
  );
  const objectiveByCampaignId = new Map(
    campaigns.map((campaign) => [campaign.id, campaign.objective ?? null]),
  );
  return { statusByCampaignId, objectiveByCampaignId };
}

/** Maps one date chunk of campaign / ad set / ad insights to insert rows (rows without ids are skipped). */
export function mapAdChunkInsights(
  insights: {
    campaignInsights: AdHierarchyInsight[];
    adsetInsights: AdHierarchyInsight[];
    adInsights: AdHierarchyInsight[];
  },
  statusByCampaignId: Map<string, string>,
  objectiveByCampaignId: Map<string, string | null>,
) {
  const { campaignInsights, adsetInsights, adInsights } = insights;
  const campaignRows: AdCampaignMetricInsert[] = [];
  const adsetRows: AdsetMetricInsert[] = [];
  const adRows: AdMetricInsert[] = [];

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
