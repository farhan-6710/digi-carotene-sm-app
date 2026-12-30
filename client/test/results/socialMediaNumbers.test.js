import { describe, expect, test } from "vitest";

import { buildChartPoints } from "@/utils/results/social-media/chartPoints";
import { buildFormatResults, sumInstagram } from "@/utils/results/social-media/overviewNumbers";
import { filterPosts, sortPosts } from "@/utils/results/social-media/postsList";
import { buildInstagramPostsCards } from "@/utils/results/social-media/postsNumbers";

describe("the numbers of the overview", () => {
  test("new followers without any day are unknown, not 0", () => {
    expect(sumInstagram([], [])).toEqual({ newFollowers: undefined, reach: 0, interactions: 0 });
    expect(sumInstagram([], [{ followers_gained: -2 }]).newFollowers).toBe(-2);
  });
});

describe("the chart", () => {
  const period = { from: "2026-12-01", to: "2026-12-31" };

  test("adds up one day, shows a day without posts as 0 and stops at the last day with numbers", () => {
    const rows = [
      { date: "2026-12-01", reach: 5 },
      { date: "2026-12-01", reach: 7 },
      { date: "2026-12-03", reach: 1 },
    ];
    const { isWeekly, points } = buildChartPoints(rows, "reach", period, "2026-12-04");
    expect(isWeekly).toBe(false);
    expect(points.map((point) => point.value)).toEqual([12, 0, 1, 0]);
  });

  test("leaves a day without followers empty, because it is unknown", () => {
    const rows = [{ date: "2026-12-02", newFollowers: 4 }];
    const { points } = buildChartPoints(rows, "newFollowers", period, "2026-12-02");
    expect(points.map((point) => point.value)).toEqual([null, 4]);
  });

  test("shows weeks in a long period", () => {
    const rows = [
      { date: "2026-10-05", reach: 1 },
      { date: "2026-10-11", reach: 2 },
      { date: "2026-10-12", reach: 4 },
    ];
    const { isWeekly, points } = buildChartPoints(rows, "reach", { from: "2026-10-05", to: "2026-12-20" }, "2026-12-20");
    expect(isWeekly).toBe(true);
    expect(points).toHaveLength(11);
    expect(points.slice(0, 3).map((point) => point.value)).toEqual([3, 4, 0]);
  });

  test("has no points without numbers", () => {
    expect(buildChartPoints([], "reach", period, "2026-12-04").points).toEqual([]);
  });
});

describe("the posts", () => {
  const post = (id, values) => ({
    id, mediaType: "Image", caption: "", postedAt: "2026-12-01", reach: 0, likes: 0, comments: 0, saves: 0,
    engagementRate: 0, ...values,
  });
  const reel = post("reel", { mediaType: "Reel", caption: "Summer glow", postedAt: "2026-12-03", reach: 10, engagementRate: 8 });
  const image = post("image", { postedAt: "2026-12-02", reach: 90, engagementRate: 2 });
  const old = post("old", { reach: 90, engagementRate: 4 });
  const ids = (posts) => posts.map(({ id }) => id);

  test("are sorted by date or by a number, the newer one first when two are equal", () => {
    expect(ids(sortPosts([old, reel, image], "newest"))).toEqual(["reel", "image", "old"]);
    expect(ids(sortPosts([old, reel, image], "reach"))).toEqual(["image", "old", "reel"]);
  });

  test("are found by format and by a word of the caption", () => {
    expect(ids(filterPosts([reel, image], { search: "GLOW", format: "all" }))).toEqual(["reel"]);
    expect(ids(filterPosts([reel, image], { search: "", format: "Image" }))).toEqual(["image"]);
  });

  test("give the average of each format, the best format first", () => {
    expect(buildFormatResults([image, old, reel])).toEqual([
      { format: "Reel", count: 1, reach: 10, engagement: 8 },
      { format: "Image", count: 2, reach: 90, engagement: 3 },
    ]);
  });

  test("have no average when there are none", () => {
    expect(buildInstagramPostsCards([])[1]).toMatchObject({ value: "0", description: null });
    expect(buildInstagramPostsCards([reel, image])[1]).toMatchObject({ value: "100", description: "50 a post" });
  });
});
