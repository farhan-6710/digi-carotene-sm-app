import { describe, expect, test } from "bun:test";

import type { CustomReportSectionStat } from "@/features/growth-and-analytics/types/customReport";
import type { PastPostMetric } from "@/features/growth-and-analytics/types/content";
import {
  pushIfPositive,
  pushStat,
  topPostsFromMetrics,
} from "@/features/growth-and-analytics/utils/reports/customReportStats";

const POST: PastPostMetric = {
  id: "1",
  accountId: "a",
  postId: "p",
  caption: "Hello",
  mediaType: "IMAGE",
  createdAt: "2026-01-01",
  reach: 10,
  impressions: 20,
  likes: 5,
  comments: 1,
  saves: 0,
  shares: 0,
  reposts: 0,
  postThumbnail: null,
};

describe("stat helpers", () => {
  test("pushStat always adds; pushIfPositive skips zero", () => {
    const stats: CustomReportSectionStat[] = [];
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
