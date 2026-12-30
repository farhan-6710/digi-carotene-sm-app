// Reads a number by its name, which Google writes as costMicros or cost_micros. Null when it is missing
export function readMetric(metrics, ...names) {
  const name = names.find((one) => metrics[one] != null);
  return name ? metrics[name] : null;
}

// A missing number is 0
export function toWholeNumber(value) {
  return Math.round(Number(value)) || 0;
}

// Google sends money in millionths
export function toMoney(micros) {
  return Math.round((Number(micros ?? 0) / 1_000_000) * 100) / 100;
}

// The cost of 1,000 views: from Google, or worked out from the cost
export function getCpm(metrics) {
  const cpm = readMetric(metrics, "averageCpm", "average_cpm");
  if (cpm !== null) return toMoney(cpm);

  const impressions = toWholeNumber(readMetric(metrics, "impressions"));
  const spend = toMoney(readMetric(metrics, "costMicros", "cost_micros"));
  return impressions > 0 ? Math.round((spend / impressions) * 1000 * 100) / 100 : 0;
}

// Our word for the status of a campaign, ad group or ad
export function toStatusName(status) {
  const name = (status ?? "").trim().toUpperCase();
  if (name === "ENABLED") return "Active";
  if (name === "PAUSED") return "Paused";
  return "Completed";
}
