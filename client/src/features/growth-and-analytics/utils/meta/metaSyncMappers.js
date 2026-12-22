export function mapCampaignStatus(status) {
  if (status === "ACTIVE") return "Active";
  if (status === "PAUSED") return "Paused";
  return "Completed";
}

export function parseMetricInt(value) {
  return Math.round(Number(value ?? 0));
}

export function parseMetricDecimal(value) {
  return Number(Number(value ?? 0).toFixed(2));
}

/** Spend in currency units, rounded to cents (same as Google Ads; DB column is numeric(14, 2)). */
export function parseSpend(value) {
  return parseMetricDecimal(value);
}

/** Meta can return attribution-only daily rows (0 delivery, non-zero results). Ads Manager omits these from daily breakdown. */
export function hasAdDeliveryMetrics(insight) {
  return (
    parseSpend(insight.spend) > 0 ||
    parseMetricInt(insight.impressions) > 0 ||
    parseMetricInt(insight.clicks) > 0
  );
}
