import { describe, expect, test } from "vitest";

import {
  buildFacebookContentStatCards,
  buildFacebookContentTypeSplit,
  buildFacebookDashboardStatCards,
  buildFacebookEngagementByType,
} from "@/utils/growth/content/facebookStatCards";

const ACCOUNT = { followers: 1200 };
const NUMBERS = { pageImpressions: 15, pageEngagements: 3, fanAdds: 2 };
const POSTS = [
  { likes: 0, comments: 0, shares: 0, engagementRate: 0 },
  { likes: 4, comments: 1, shares: 1, engagementRate: 6 },
];

describe("Facebook stat cards and charts", () => {
  test("dashboard cards use account followers and page totals", () => {
    const cards = buildFacebookDashboardStatCards(ACCOUNT, NUMBERS);
    expect(cards.map((card) => card.value)).toEqual(["1,200", "15", "3", "2"]);
    expect(cards[3].description).toBe("In selected range");
    const none = buildFacebookDashboardStatCards(ACCOUNT, { ...NUMBERS, fanAdds: 0 });
    expect(none[3].description).toBe("No new follows in selected range");
  });

  test("content cards total reactions, comments and shares", () => {
    const cards = buildFacebookContentStatCards(POSTS);
    expect(cards.map((card) => card.value)).toEqual(["2", "4", "1", "1"]);
    expect(cards[1].description).toBe("Across 2 posts");
  });

  test("type split and engagement are empty without posts", () => {
    expect(buildFacebookContentTypeSplit([])).toEqual([]);
    expect(buildFacebookEngagementByType([])).toEqual([]);
    expect(buildFacebookContentTypeSplit(POSTS)[0].value).toBe(2);
    expect(buildFacebookEngagementByType(POSTS)).toEqual([{ label: "Posts", value: 3 }]);
  });
});
