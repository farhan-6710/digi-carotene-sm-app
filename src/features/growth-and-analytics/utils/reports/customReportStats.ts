import { CUSTOM_REPORT_TOP_POSTS } from "@/features/growth-and-analytics/constants/reports/customReport";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { PastPostMetric } from "@/features/growth-and-analytics/types/content";
import type { CustomReportSectionStat } from "@/features/growth-and-analytics/types/customReport";
import { mapPastPostToPostRow } from "@/features/growth-and-analytics/utils/content/instagramPostMetrics";
import { formatCompact } from "@/features/growth-and-analytics/utils/shared/formatters";

export function pushStat(
  stats: CustomReportSectionStat[],
  label: string,
  value: string,
) {
  stats.push({ label, value });
}

export function pushIfPositive(
  stats: CustomReportSectionStat[],
  label: string,
  value: number,
  format: (n: number) => string = formatCompact,
) {
  if (value > 0) pushStat(stats, label, format(value));
}

export function topPostsFromMetrics(posts: PastPostMetric[]) {
  return [...posts]
    .sort((a, b) => b.reach + b.likes - (a.reach + a.likes))
    .slice(0, CUSTOM_REPORT_TOP_POSTS)
    .map((post) => {
      const row = mapPastPostToPostRow(post);
      return {
        caption: (row.caption ?? "").slice(0, 90) || "(No caption)",
        detail: [
          `Reach ${formatCompact(row.reach)}`,
          `Views ${formatCompact(row.views)}`,
          `Likes ${formatCompact(row.likes)}`,
          `Comments ${formatCompact(row.comments)}`,
          `Saves ${formatCompact(row.saves)}`,
          `Shares ${formatCompact(row.shares)}`,
          `Reposts ${formatCompact(row.reposts)}`,
        ].join(" · "),
      };
    });
}

export function sumCampaignRows(rows: CampaignMetricRow[]) {
  return rows.reduce(
    (acc, row) => {
      acc.spend += row.spend;
      acc.impressions += row.impressions;
      acc.reach += row.reach;
      acc.clicks += row.clicks;
      acc.conversions += row.conversions;
      acc.conversionValue += row.conversionValue;
      acc.videoViews += row.videoViews;
      acc.localShopVisits += row.localShopVisits;
      acc.localWebsiteVisits += row.localWebsiteVisits;
      acc.localDirectionViews += row.localDirectionViews;
      acc.localCalls += row.localCalls;
      acc.localOrders += row.localOrders;
      acc.localMenuViews += row.localMenuViews;
      acc.localOtherActions += row.localOtherActions;
      return acc;
    },
    {
      spend: 0,
      impressions: 0,
      reach: 0,
      clicks: 0,
      conversions: 0,
      conversionValue: 0,
      videoViews: 0,
      localShopVisits: 0,
      localWebsiteVisits: 0,
      localDirectionViews: 0,
      localCalls: 0,
      localOrders: 0,
      localMenuViews: 0,
      localOtherActions: 0,
    },
  );
}
