import { describe, expect, it } from "vitest";

import { cutSummaries } from "@/utils/analytics-reports/cutSummaries";

const summaries = [
  { clientName: "Lotus", totalPosts: 3, posts: [1, 2, 3] },
  { clientName: "Verde", totalPosts: 2, posts: [4, 5] },
];

describe("cutSummaries", () => {
  it("cuts a page in the middle of a client and keeps the numbers of the client", () => {
    expect(cutSummaries(summaries, 0, 2)).toEqual([{ clientName: "Lotus", totalPosts: 3, posts: [1, 2] }]);
    expect(cutSummaries(summaries, 2, 4)).toEqual([
      { clientName: "Lotus", totalPosts: 3, posts: [3] },
      { clientName: "Verde", totalPosts: 2, posts: [4] },
    ]);
  });

  it("leaves out clients without posts on the page", () => {
    expect(cutSummaries(summaries, 4, 6)).toEqual([{ clientName: "Verde", totalPosts: 2, posts: [5] }]);
  });
});
