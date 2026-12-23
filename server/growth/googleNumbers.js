// Reads a number by its name, which Google writes as costMicros or cost_micros. Null when it is missing
export function googleAdsMetricGet(metrics, ...keys) {
  for (const key of keys) {
    if (key in metrics && metrics[key] != null) return metrics[key];
  }
  return null;
}

export function googleAdsParseInt(value) {
  if (typeof value === "number") return Math.round(value);
  if (typeof value === "string" && value !== "" && !Number.isNaN(Number(value))) {
    return Math.round(Number(value));
  }
  return 0;
}

// Google sends money in millionths
export function googleAdsMicrosToCurrency(micros) {
  return Math.round((Number(micros ?? 0) / 1_000_000) * 100) / 100;
}

// False for a day on which nothing was shown
export function googleAdsRowHasDelivery(metrics) {
  const spend = googleAdsMicrosToCurrency(
    googleAdsMetricGet(metrics, "costMicros", "cost_micros") ?? 0,
  );
  const impressions = googleAdsParseInt(
    googleAdsMetricGet(metrics, "impressions") ?? 0,
  );
  const clicks = googleAdsParseInt(googleAdsMetricGet(metrics, "clicks") ?? 0);
  return spend > 0 || impressions > 0 || clicks > 0;
}

// The cost of 1,000 views: from Google, or worked out from the cost
export function googleAdsCpm(metrics) {
  const avgCpm = googleAdsMetricGet(metrics, "averageCpm", "average_cpm");
  if (avgCpm != null) return googleAdsMicrosToCurrency(avgCpm);

  const impressions = googleAdsParseInt(
    googleAdsMetricGet(metrics, "impressions") ?? 0,
  );
  const spend = googleAdsMicrosToCurrency(
    googleAdsMetricGet(metrics, "costMicros", "cost_micros") ?? 0,
  );
  if (impressions <= 0) return 0;
  return Math.round((spend / impressions) * 1000 * 100) / 100;
}

// Our word for the status of a campaign, ad group or ad
export function mapGoogleCampaignStatus(status) {
  const normalized = (status ?? "").trim().toUpperCase();
  if (normalized === "ENABLED") return "Active";
  if (normalized === "PAUSED") return "Paused";
  return "Completed";
}
