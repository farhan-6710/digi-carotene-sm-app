import { describe, expect, test } from "vitest";

import { buildFacebookNumbers } from "../results/facebookRows";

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

const POSTS = [
  { id: "old", message: "Old", created_time: "2026-02-01T10:00:00+0000", reactions: { summary: { total_count: 9 } } },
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

const days = { from: "2026-03-01", to: "2026-03-31" };
const build = (insights) => buildFacebookNumbers({ followers: 1200, days, insights, posts: POSTS });

describe("the numbers of a Facebook Page", () => {
  test("builds sorted daily rows from the insight series", () => {
    const { dailyRows } = build(INSIGHTS);
    expect(dailyRows.map((row) => [row.date, row.impressions, row.engagement, row.newFollowers])).toEqual([
      ["2026-03-01", 5, 3, 2],
      ["2026-03-02", 10, 0, 0],
    ]);
    expect(dailyRows[0].followers).toBe(1200);
  });

  test("keeps posts in range, newest first, with interactions as the score", () => {
    const { posts } = build(INSIGHTS);
    expect(posts.map((post) => post.id)).toEqual(["b", "a"]);
    expect(posts[1]).toMatchObject({ caption: "Untitled post", likes: 4, engagementRate: 6, linkToDetail: false });
  });

  test("sums interactions and page totals", () => {
    const { posts, pageImpressions, pageEngagements, fanAdds } = build(INSIGHTS);
    const sum = (name) => posts.reduce((total, post) => total + post[name], 0);
    expect(["likes", "comments", "saves", "shares", "reposts", "views"].map(sum)).toEqual([4, 1, 0, 1, 0, 0]);
    expect([pageImpressions, pageEngagements, fanAdds]).toEqual([15, 3, 2]);
  });

  test("the totals count every part of a long period, not only the first", () => {
    const april = { name: "page_media_view", values: [{ value: 100, end_time: "2026-03-30T08:00:00+0000" }] };
    expect(build([...INSIGHTS, april]).pageImpressions).toBe(115);
  });
});
