const CAMPAIGN_STATUS_SORT_ORDER = {
  Active: 0,
  Paused: 1,
  Completed: 2,
};

function compareCampaignRows(a, b) {
  const statusDiff =
    CAMPAIGN_STATUS_SORT_ORDER[a.status] - CAMPAIGN_STATUS_SORT_ORDER[b.status];
  if (statusDiff !== 0) {
    return statusDiff;
  }

  return b.spend - a.spend;
}

// One row for each campaign with the totals of its days: active ones first, then by spend
export function buildCampaignRows(rows) {
  const byCampaign = new Map();

  for (const row of rows) {
    const current = byCampaign.get(row.campaign_id) ?? {
      name: row.campaign_name,
      status: row.status,
      objective: row.objective,
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
    };
    current.name = row.campaign_name;
    current.status = row.status;
    if (row.objective) current.objective = row.objective;
    current.spend += row.spend;
    current.impressions += row.impressions;
    current.clicks += row.clicks;
    current.conversions += row.conversions;
    byCampaign.set(row.campaign_id, current);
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
