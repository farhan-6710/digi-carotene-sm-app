import { describe, expect, test } from "vitest";

import {
  calcPostEngagementRate,
  countFollowers,
  sumFollowersGained,
  sumPostInteractionTotals,
  toPostRow,
} from "@/utils/growth/content/instagramPostMetrics";
import { buildDashboardStatCards } from "@/utils/growth/dashboard/dashboardMetrics";

const POST = {
  id: 7, media_type: "VIDEO", caption: "Hello", created_at: "2026-12-01T23:30:00Z", post_thumbnail: null,
  reach: 200, impressions: 300, likes: 10, comments: 5, saves: 3, shares: 1, reposts: 1,
};

describe("the numbers of a post", () => {
  test("the engagement rate counts every interaction, and is 0 without reach", () => {
    expect(calcPostEngagementRate(POST)).toBe(10);
    expect(calcPostEngagementRate({ ...POST, reach: 0 })).toBe(0);
  });

  test("a row of the table shows a video as a Reel and impressions as views", () => {
    expect(toPostRow(POST)).toMatchObject({ id: 7, mediaType: "Reel", views: 300, engagementRate: 10, postThumbnail: null });
    expect(toPostRow({ ...POST, media_type: "CAROUSEL" }).mediaType).toBe("Carousel");
  });

  test("totals add up all posts, and no posts give 0", () => {
    expect(sumPostInteractionTotals([POST, POST])).toEqual({ likes: 20, comments: 10, saves: 6, shares: 2, reposts: 2, views: 600 });
    expect(sumPostInteractionTotals([]).likes).toBe(0);
  });
});

describe("followers", () => {
  test("the number of the profile comes first, then the one of the account", () => {
    expect(countFollowers({ followers: 5 }, { followers_count: 9 })).toBe(9);
    expect(countFollowers({ followers: 5 }, { followers_count: 0 })).toBe(5);
    expect(countFollowers({ followers: 5 }, undefined)).toBe(5);
  });

  test("the gained followers of all days are added up, also when some were lost", () => {
    expect(sumFollowersGained([{ followers_gained: 4 }, { followers_gained: -1 }])).toBe(3);
  });

  test("the overview cards show followers, interactions, reach and gained followers", () => {
    const cards = buildDashboardStatCards([POST], 900, 3);
    expect(cards.map((card) => card.value)).toEqual(["900", "20", "200", "3"]);
    expect(buildDashboardStatCards([], 900, 0)[3].description).toBe("No follower gain in selected range");
  });
});
