export function mapIgMediaType(
  mediaType?: string,
  productType?: string,
): "Reel" | "Image" | "Carousel" | "Story" {
  if (productType === "REELS" || mediaType === "VIDEO") return "Reel";
  if (mediaType === "CAROUSEL_ALBUM") return "Carousel";
  if (mediaType === "STORY") return "Story";
  return "Image";
}

export function mapCampaignStatus(status?: string): "Active" | "Paused" | "Completed" {
  if (status === "ACTIVE") return "Active";
  if (status === "PAUSED") return "Paused";
  return "Completed";
}

export function parseMetricInt(value: string | number | undefined): number {
  return Math.round(Number(value ?? 0));
}

export function parseMetricDecimal(value: string | number | undefined): number {
  return Number(Number(value ?? 0).toFixed(2));
}

/** Spend in currency units, rounded to cents (same as Google Ads; DB column is numeric(14, 2)). */
export function parseSpend(value: string | number | undefined): number {
  return parseMetricDecimal(value);
}

/** Meta can return attribution-only daily rows (0 delivery, non-zero results). Ads Manager omits these from daily breakdown. */
export function hasAdDeliveryMetrics(insight: {
  spend?: string | number;
  impressions?: string | number;
  clicks?: string | number;
}): boolean {
  return (
    parseSpend(insight.spend) > 0 ||
    parseMetricInt(insight.impressions) > 0 ||
    parseMetricInt(insight.clicks) > 0
  );
}
