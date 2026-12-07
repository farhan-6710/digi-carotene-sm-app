import { describe, expect, test } from "bun:test";

import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import { buildFacebookOrganicAnalytics } from "@/features/growth-and-analytics/utils/content/facebookOrganicMetrics";
import {
  buildFacebookContentStatCards,
  buildFacebookContentTypeSplit,
  buildFacebookDashboardStatCards,
  buildFacebookEngagementByType,
} from "@/features/growth-and-analytics/utils/content/facebookStatCards";

const ACCOUNT: OrganicAccount = {
  id: "acc",
  platform: "facebook",
  accountName: "Page",
  accountId: "p1",
  followers: 1200,
  isActive: true,
  clientId: null,
  lastSyncedAt: null,
};

const INSIGHTS = [
  {
    name: "page_media_view",
    values: [
      { value: 10, end_time: "2026-03-02T08:00:00+0000" },
      { value: 5, end_time: "2026-03-01T08:00:00+0000" },
    ],
  },
  { name: "page_post_engagements", values: [{ value: 3, end_time: "2026-03-01T08:00:00+0000" }] },
  { name: "page_daily_follows_unique", values: [{ value: 2, end_time: "2026-03-01T08:00:00+0000" }, { end_time: "" }] },
];

const FB_POSTS = [
  {
    id: "old",
    message: "Old",
    created_time: "2026-02-01T10:00:00+0000",
    reactions: { summary: { total_count: 9 } },
  },
  {
    id: "a",
    message: "  ",
    created_time: "2026-03-01T10:00:00+0000",
    reactions: { summary: { total_count: 4 } },
    comments: { summary: { total_count: 1 } },
    shares: { count: 1 },
  },
  { id: "b", message: "B", created_time: "2026-03-05T10:00:00+0000" },
];

const analytics = buildFacebookOrganicAnalytics({
  account: ACCOUNT,
  range: { from: "2026-03-01", to: "2026-03-31" },
  insights: INSIGHTS,
  fbPosts: FB_POSTS,
});

describe("buildFacebookOrganicAnalytics", () => {
  test("builds sorted daily rows from the insight series", () => {
    expect(analytics.dailyRows.map((row) => [row.date, row.impressions, row.engagement, row.newFollowers])).toEqual([
      ["2026-03-01", 5, 3, 2],
      ["2026-03-02", 10, 0, 0],
    ]);
    expect(analytics.dailyRows[0].followers).toBe(1200);
  });

  test("keeps posts in range, newest first, with interactions as the score", () => {
    expect(analytics.posts.map((post) => post.id)).toEqual(["b", "a"]);
    expect(analytics.posts[1]).toMatchObject({ caption: "Untitled post", likes: 4, engagementRate: 6 });
    expect(analytics.contentRows[1]).toMatchObject({ id: "a", linkToDetail: false });
  });

  test("sums interactions and page totals", () => {
    expect(analytics.interactionTotals).toEqual({ likes: 4, comments: 1, saves: 0, shares: 1, reposts: 0, views: 0 });
    expect([analytics.pageImpressions, analytics.pageEngagements, analytics.fanAdds]).toEqual([15, 3, 2]);
  });
});

describe("Facebook stat cards and charts", () => {
  test("dashboard cards use account followers and page totals", () => {
    const cards = buildFacebookDashboardStatCards(ACCOUNT, analytics);
    expect(cards.map((card) => card.value)).toEqual(["1,200", "15", "3", "2"]);
    expect(cards[3].description).toBe("In selected range");
    const none = buildFacebookDashboardStatCards(ACCOUNT, { ...analytics, fanAdds: 0 });
    expect(none[3].description).toBe("No new follows in selected range");
  });

  test("content cards total reactions, comments and shares", () => {
    const cards = buildFacebookContentStatCards(analytics.posts);
    expect(cards.map((card) => card.value)).toEqual(["2", "4", "1", "1"]);
    expect(cards[1].description).toBe("Across 2 posts");
  });

  test("type split and engagement are empty without posts", () => {
    expect(buildFacebookContentTypeSplit([])).toEqual([]);
    expect(buildFacebookEngagementByType([])).toEqual([]);
    expect(buildFacebookContentTypeSplit(analytics.posts)[0].value).toBe(2);
    expect(buildFacebookEngagementByType(analytics.posts)).toEqual([{ label: "Posts", value: 3 }]);
  });
});
