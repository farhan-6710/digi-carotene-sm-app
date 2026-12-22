import { describe, expect, test } from "vitest";

import { mapMetaMediaTypeToDb, resolvePostThumbnail, toFollowerDays, toPost } from "../growth/instagramRows";

const NUMBERS = { reach: 5, impressions: 9, saves: 1, shares: 2, reposts: 0 };

describe("the kind of a post", () => {
  test("maps reels, carousels, videos and defaults to image", () => {
    expect(mapMetaMediaTypeToDb("VIDEO", "REELS")).toBe("REEL");
    expect(mapMetaMediaTypeToDb("REELS")).toBe("REEL");
    expect(mapMetaMediaTypeToDb("CAROUSEL_ALBUM")).toBe("CAROUSEL");
    expect(mapMetaMediaTypeToDb("VIDEO")).toBe("VIDEO");
    expect(mapMetaMediaTypeToDb(undefined)).toBe("IMAGE");
  });
});

describe("the picture of a post", () => {
  test("images use media_url; videos prefer thumbnail_url", () => {
    const post = { id: "1", media_url: " m ", thumbnail_url: "t" };
    expect(resolvePostThumbnail(post, "IMAGE")).toBe("m");
    expect(resolvePostThumbnail(post, "REEL")).toBe("t");
    expect(resolvePostThumbnail({ id: "2", media_url: "m" }, "VIDEO")).toBe("m");
    expect(resolvePostThumbnail({ id: "3" }, "CAROUSEL")).toBeNull();
  });
});

describe("the row of a post", () => {
  test("fills defaults for caption and counts", () => {
    expect(toPost({ id: "1", caption: "  ", timestamp: "2026-01-01" }, NUMBERS)).toEqual({
      post_id: "1",
      caption: "(No caption)",
      media_type: "IMAGE",
      created_at: "2026-01-01",
      reach: 5,
      impressions: 9,
      likes: 0,
      comments: 0,
      saves: 1,
      shares: 2,
      reposts: 0,
      post_thumbnail: null,
    });
  });
});

test("the followers of a day are a number, or a number inside { value }", () => {
  const values = [
    { end_time: "2026-03-02T08:00:00+0000", value: 3 },
    { end_time: "2026-03-03T08:00:00+0000", value: { value: 4 } },
    { value: 9 },
  ];
  expect(toFollowerDays({ data: [{ name: "follower_count", values }] })).toEqual([
    { date: "2026-03-02", followers_gained: 3 },
    { date: "2026-03-03", followers_gained: 4 },
  ]);
  expect(toFollowerDays({})).toEqual([]);
});
