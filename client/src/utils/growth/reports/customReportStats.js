import { CUSTOM_REPORT_TOP_POSTS } from "@/constants/growth/reports/customReport";
import { toPostRow } from "@/utils/growth/content/instagramPostMetrics";
import { formatCompact } from "@/utils/growth/shared/formatters";

export function pushStat(stats, label, value) {
  stats.push({ label, value });
}

// Leaves out a number that is 0
export function pushIfPositive(stats, label, value, format = formatCompact) {
  if (value > 0) pushStat(stats, label, format(value));
}

// The best posts for the report, by reach and likes
export function topPostsFromMetrics(posts) {
  return [...posts]
    .sort((a, b) => b.reach + b.likes - (a.reach + a.likes))
    .slice(0, CUSTOM_REPORT_TOP_POSTS)
    .map((post) => {
      const row = toPostRow(post);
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

// The totals of an ad account for the report
export function sumCampaignRows(rows) {
  return rows.reduce(
    (acc, row) => {
      acc.spend += row.spend;
      acc.impressions += row.impressions;
      acc.reach += row.reach;
      acc.clicks += row.clicks;
      acc.conversions += row.conversions;
      acc.conversionValue += row.conversion_value;
      acc.videoViews += row.video_views;
      acc.localShopVisits += row.local_shop_visits;
      acc.localWebsiteVisits += row.local_website_visits;
      acc.localDirectionViews += row.local_direction_views;
      acc.localCalls += row.local_calls;
      acc.localOrders += row.local_orders;
      acc.localMenuViews += row.local_menu_views;
      acc.localOtherActions += row.local_other_actions;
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
