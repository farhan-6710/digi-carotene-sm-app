import { describe, expect, test } from "vitest";

import { compareWithUsual, getPostVerdict, getUsualPost } from "@/utils/results/social-media/usualPost";

const toRow = (id, reach, engagementRate = 5) => ({
  id, reach, engagementRate, views: 0, likes: 0, comments: 0, saves: 0, shares: 0, reposts: 0, postedAt: "2026-12-01T10:00:00Z",
});
const NOW = new Date("2026-12-20T10:00:00Z");
const usual = { reach: 100, engagementRate: 5 };
const titleOf = (reach, engagementRate) => getPostVerdict(toRow(1, reach, engagementRate), usual, NOW).title;

describe("the usual post of an account", () => {
  test("is the middle of the other posts, so one very successful post does not change it", () => {
    const posts = [toRow(1, 500), toRow(2, 100), toRow(3, 120), toRow(4, 90000)];
    expect(getUsualPost(posts[0], posts)).toMatchObject({ count: 3, reach: 120 });
    expect(getUsualPost(toRow(9, 1), posts)).toMatchObject({ count: 4, reach: 310 });
  });

  test("needs three other posts", () => {
    const posts = [toRow(1, 500), toRow(2, 100), toRow(3, 120)];
    expect(getUsualPost(posts[0], posts)).toBeNull();
  });
});

describe("a number next to the usual one", () => {
  test("a small difference is the same, and there is no percentage of 0", () => {
    expect(compareWithUsual(145, 100)).toEqual({ text: "45% more", direction: "up" });
    expect(compareWithUsual(68, 100)).toEqual({ text: "32% less", direction: "down" });
    expect(compareWithUsual(95, 100)).toEqual({ text: "5% less", direction: "same" });
    expect(compareWithUsual(100, 100)).toEqual({ text: "the same", direction: "same" });
    expect(compareWithUsual(4, 0)).toBeNull();
  });
});

describe("did the post do well", () => {
  test("looks at how many saw it and how many of them reacted", () => {
    expect(titleOf(200, 5)).toBe("Better than a usual post");
    expect(titleOf(50, 5)).toBe("Weaker than a usual post");
    expect(titleOf(104, 5)).toBe("Like a usual post");
    expect(titleOf(200, 2)).toBe("Many saw it, but few reacted");
    expect(titleOf(50, 9)).toBe("Few saw it, but they liked it");
  });

  test("does not judge a post of the last days, or without other posts", () => {
    const newPost = { ...toRow(1, 10), postedAt: "2026-12-19T10:00:00Z" };
    expect(getPostVerdict(newPost, usual, NOW).title).toBe("Too new to judge");
    expect(getPostVerdict(toRow(1, 10), null, NOW).title).toBe("Nothing to compare it with yet");
  });
});
