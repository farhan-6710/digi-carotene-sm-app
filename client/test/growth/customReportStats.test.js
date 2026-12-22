import { describe, expect, test } from "vitest";

import {
  pushIfPositive,
  pushStat,
  topPostsFromMetrics,
} from "@/utils/growth/reports/customReportStats";

const POST = {
  id: "1",
  account_id: "a",
  post_id: "p",
  caption: "Hello",
  media_type: "IMAGE",
  created_at: "2026-01-01",
  reach: 10,
  impressions: 20,
  likes: 5,
  comments: 1,
  saves: 0,
  shares: 0,
  reposts: 0,
  post_thumbnail: null,
};

describe("stat helpers", () => {
  test("pushStat always adds; pushIfPositive skips zero", () => {
    const stats = [];
    pushStat(stats, "Followers", "100");
    pushIfPositive(stats, "Clicks", 0);
    pushIfPositive(stats, "Reach", 12, (n) => `${n}!`);
    expect(stats).toEqual([
      { label: "Followers", value: "100" },
      { label: "Reach", value: "12!" },
    ]);
  });
});

describe("topPostsFromMetrics", () => {
  test("orders by reach + likes, caps the list and fills empty captions", () => {
    const posts = Array.from({ length: 7 }, (_, index) => ({ ...POST, id: String(index), reach: index }));
    const top = topPostsFromMetrics([...posts, { ...POST, id: "x", caption: "", reach: 100 }]);
    expect(top).toHaveLength(5);
    expect(top[0].caption).toBe("(No caption)");
    expect(top[0].detail.startsWith("Reach 100")).toBe(true);
  });
});
