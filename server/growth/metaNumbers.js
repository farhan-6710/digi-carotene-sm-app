// Our word for the status of a campaign, ad set or ad
export function mapCampaignStatus(status) {
  if (status === "ACTIVE") return "Active";
  if (status === "PAUSED") return "Paused";
  return "Completed";
}

export function parseMetricInt(value) {
  return Math.round(Number(value ?? 0));
}

// Money and shares with two decimals, as the database keeps them
export function parseMetricDecimal(value) {
  return Number(Number(value ?? 0).toFixed(2));
}

// False for a day that has only late results and no delivery. Ads Manager leaves those out too
export function hasAdDeliveryMetrics(insight) {
  return (
    parseMetricDecimal(insight.spend) > 0 ||
    parseMetricInt(insight.impressions) > 0 ||
    parseMetricInt(insight.clicks) > 0
  );
}
