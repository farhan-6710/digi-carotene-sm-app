import { describe, expect, test } from "bun:test";

import {
  mapMediaToInsert,
  mapMetaMediaTypeToDb,
  resolvePostThumbnail,
} from "@/services/growth/instagramBackfillMappers";

const INSIGHTS = { reach: 5, impressions: 9, saves: 1, shares: 2, reposts: 0 };

describe("mapMetaMediaTypeToDb", () => {
  test("maps reels, carousels, videos and defaults to image", () => {
    expect(mapMetaMediaTypeToDb("VIDEO", "REELS")).toBe("REEL");
    expect(mapMetaMediaTypeToDb("REELS")).toBe("REEL");
    expect(mapMetaMediaTypeToDb("CAROUSEL_ALBUM")).toBe("CAROUSEL");
    expect(mapMetaMediaTypeToDb("VIDEO")).toBe("VIDEO");
    expect(mapMetaMediaTypeToDb(undefined)).toBe("IMAGE");
  });
});

describe("resolvePostThumbnail", () => {
  test("images use media_url; videos prefer thumbnail_url", () => {
    const item = { id: "1", media_url: " m ", thumbnail_url: "t" };
    expect(resolvePostThumbnail(item, "IMAGE")).toBe("m");
    expect(resolvePostThumbnail(item, "REEL")).toBe("t");
    expect(resolvePostThumbnail({ id: "2", media_url: "m" }, "VIDEO")).toBe("m");
    expect(resolvePostThumbnail({ id: "3" }, "CAROUSEL")).toBeNull();
  });
});

describe("mapMediaToInsert", () => {
  test("fills defaults for caption and counts", () => {
    const row = mapMediaToInsert({ id: "1", caption: "  ", timestamp: "2026-01-01" }, "IMAGE", INSIGHTS);
    expect(row).toEqual({
      postId: "1",
      caption: "(No caption)",
      mediaType: "IMAGE",
      createdAt: "2026-01-01",
      reach: 5,
      impressions: 9,
      likes: 0,
      comments: 0,
      saves: 1,
      shares: 2,
      reposts: 0,
      postThumbnail: null,
    });
  });
});
