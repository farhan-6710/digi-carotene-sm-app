import type {
  CampaignMetricRow,
  CampaignRow,
} from "@/features/growth-and-analytics/types/campaigns";

const CAMPAIGN_STATUS_SORT_ORDER: Record<CampaignRow["status"], number> = {
  Active: 0,
  Paused: 1,
  Completed: 2,
};

function compareCampaignRows(a: CampaignRow, b: CampaignRow): number {
  const statusDiff =
    CAMPAIGN_STATUS_SORT_ORDER[a.status] - CAMPAIGN_STATUS_SORT_ORDER[b.status];
  if (statusDiff !== 0) {
    return statusDiff;
  }

  return b.spend - a.spend;
}

export function buildCampaignRows(rows: CampaignMetricRow[]): CampaignRow[] {
  const byCampaign = new Map<
    string,
    {
      name: string;
      status: CampaignRow["status"];
      objective: string | null;
      spend: number;
      impressions: number;
      clicks: number;
      conversions: number;
    }
  >();

  for (const row of rows) {
    const current = byCampaign.get(row.campaignId) ?? {
      name: row.campaignName,
      status: row.status,
      objective: row.objective,
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
    };
    current.name = row.campaignName;
    current.status = row.status;
    if (row.objective) current.objective = row.objective;
    current.spend += row.spend;
    current.impressions += row.impressions;
    current.clicks += row.clicks;
    current.conversions += row.conversions;
    byCampaign.set(row.campaignId, current);
  }

  return [...byCampaign.entries()]
    .map(([campaignId, totals]) => ({
      id: campaignId,
      name: totals.name,
      status: totals.status,
      objective: totals.objective,
      spend: totals.spend,
      impressions: totals.impressions,
      clicks: totals.clicks,
      ctr: totals.impressions
        ? Number(((totals.clicks / totals.impressions) * 100).toFixed(2))
        : 0,
      conversions: totals.conversions,
    }))
    .sort(compareCampaignRows);
}
