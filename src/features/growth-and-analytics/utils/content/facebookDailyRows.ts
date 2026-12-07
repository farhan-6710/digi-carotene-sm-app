import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type { DailyMetricRow } from "@/features/growth-and-analytics/types/content";
import type { InsightSeries } from "@/features/growth-and-analytics/utils/content/facebookOrganicMetrics";

export function buildFacebookDailyRowsFromInsights(
  account: OrganicAccount,
  insights: InsightSeries[],
): DailyMetricRow[] {
  const byDate = new Map<string, DailyMetricRow>();

  const ensureRow = (date: string) => {
    const existing = byDate.get(date);
    if (existing) return existing;
    const row: DailyMetricRow = {
      accountId: account.id,
      accountName: account.accountName,
      platform: "facebook",
      date,
      followers: account.followers,
      newFollowers: 0,
      reach: 0,
      impressions: 0,
      engagement: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      reposts: 0,
      saves: 0,
      clicks: 0,
    };
    byDate.set(date, row);
    return row;
  };

  for (const series of insights) {
    for (const point of series.values ?? []) {
      const date = (point.end_time ?? "").slice(0, 10);
      if (!date) continue;
      const row = ensureRow(date);
      const value = point.value ?? 0;
      if (
        series.name === "page_media_view" ||
        series.name === "page_impressions"
      ) {
        row.impressions += value;
        row.reach += value;
      } else if (series.name === "page_post_engagements") {
        row.engagement += value;
      } else if (
        series.name === "page_daily_follows_unique" ||
        series.name === "page_daily_follows" ||
        series.name === "page_fan_adds"
      ) {
        row.newFollowers += value;
      }
    }
  }

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}
