export function googleAdsMetricGet(
  metrics,
  ...keys
) {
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

export function googleAdsMicrosToCurrency(micros) {
  return Math.round((Number(micros ?? 0) / 1_000_000) * 100) / 100;
}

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

export function mapGoogleCampaignStatus(status) {
  const normalized = (status ?? "").trim().toUpperCase();
  if (normalized === "ENABLED") return "Active";
  if (normalized === "PAUSED") return "Paused";
  return "Completed";
}

export function googleAdsDateFilter(fromDate, toDate) {
  if (fromDate === toDate) return `segments.date = '${fromDate}'`;
  return `segments.date BETWEEN '${fromDate}' AND '${toDate}'`;
}
