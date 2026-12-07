import { describe, expect, test } from "bun:test";

import {
  parseCommittedCount,
  parseProjectCommittedCounts,
} from "@/features/sm-projects/utils/projectCommittedCounts";

const blankCounts = {
  committedSinglePosts: "",
  committedCarousels: "",
  committedReels: "",
  committedStories: "",
  committedVideos: "",
};

describe("parseCommittedCount", () => {
  test("parses a trimmed whole number and treats blank as 0", () => {
    expect(parseCommittedCount("12", "Reels")).toEqual({ ok: true, value: 12 });
    expect(parseCommittedCount("  ", "Reels")).toEqual({ ok: true, value: 0 });
  });

  test("returns an error for negatives, decimals and text", () => {
    const error = "Reels must be a whole number 0 or greater.";
    expect(parseCommittedCount("-1", "Reels")).toEqual({ ok: false, error });
    expect(parseCommittedCount("1.5", "Reels")).toEqual({ ok: false, error });
    expect(parseCommittedCount("abc", "Reels")).toEqual({ ok: false, error });
  });
});

describe("parseProjectCommittedCounts", () => {
  test("returns all five counts", () => {
    const result = parseProjectCommittedCounts({
      ...blankCounts,
      committedReels: "4",
    });
    expect(result).toEqual({
      ok: true,
      value: {
        committedSinglePosts: 0,
        committedCarousels: 0,
        committedReels: 4,
        committedStories: 0,
        committedVideos: 0,
      },
    });
  });

  test("returns the first error in field order", () => {
    const result = parseProjectCommittedCounts({
      ...blankCounts,
      committedCarousels: "x",
      committedReels: "-2",
    });
    expect(result).toEqual({
      ok: false,
      error: "Committed carousels must be a whole number 0 or greater.",
    });
  });
});
