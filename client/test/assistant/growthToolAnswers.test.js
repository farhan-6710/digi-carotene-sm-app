import { beforeEach, describe, expect, test, vi } from "vitest";

import { getCampaignBenchmark } from "@/services/assistant/assistantBenchmarkToolService";
import { ORGANIC_TOOLS } from "@/services/assistant/assistantOrganicToolsService";
import { fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import {
  fetchInstagramFollowers,
  fetchInstagramPost,
  fetchInstagramPosts,
  fetchInstagramProfiles,
} from "@/services/growth/instagramService";
import { fetchCampaignLearning } from "@/services/growth/learningService";

vi.mock("@/services/growth/growthAccountsService");
vi.mock("@/services/growth/instagramService");
vi.mock("@/services/growth/learningService");

const CTX = { basePath: "/growth" };
const POST = {
  id: 7, account_id: "p1", post_id: "ig7", caption: "Hello", media_type: "REEL", created_at: "2026-12-01T10:00:00Z",
  reach: 10, impressions: 20, likes: 1, comments: 2, saves: 3, shares: 4, reposts: 5, post_thumbnail: null,
};

beforeEach(() => {
  vi.resetAllMocks();
  fetchOrganicAccounts.mockResolvedValue([{ id: "a1", platform: "instagram", account_name: "Shop", followers: 50 }]);
});

// Gemini knows these names from the tool descriptions, so they may not change
describe("what Pulse tells Gemini", () => {
  test("the benchmark of a campaign", async () => {
    fetchCampaignLearning.mockResolvedValue({
      active_benchmark: {
        id: "b1", mode: "auto", status: "active", values: { roas: 3 }, best_windows: [{ start: "2026-10-12", end: "2026-10-18" }],
        reason: null, created_at: "2026-10-20T00:00:00Z",
      },
      kpi_config: { primary_kpi: "roas", secondary_kpis: ["ctr"], min_results: 10 },
    });
    const args = { ad_account_id: "acc", campaign_id: "c1" };
    expect(await getCampaignBenchmark("me", args, CTX)).toEqual({
      campaignId: "c1",
      benchmark: {
        mode: "auto", status: "active", values: { roas: 3 }, bestWindows: [{ start: "2026-10-12", end: "2026-10-18" }],
        reason: null, createdAt: "2026-10-20T00:00:00Z",
      },
      kpiConfig: { primaryKpi: "roas", secondaryKpis: ["ctr"] },
      learningLink: expect.stringContaining("/growth/campaigns/c1/learning"),
    });

    fetchCampaignLearning.mockResolvedValue(null);
    expect(await getCampaignBenchmark("me", args, CTX)).toMatchObject({ benchmark: null, kpiConfig: null });
  });

  test("one post", async () => {
    fetchInstagramPost.mockResolvedValue({ post: POST, profile: { username: "shop", organic_account_id: "a1" } });
    expect(await ORGANIC_TOOLS.get_organic_post_performance("me", { post_id: "7" }, CTX)).toEqual({
      postId: "7", metaPostId: "ig7", organicAccountId: "a1", accountName: "Shop", caption: "Hello", mediaType: "REEL",
      createdAt: "2026-12-01T10:00:00Z", reach: 10, views: 20, likes: 1, comments: 2, saves: 3, shares: 4, reposts: 5,
      link: expect.stringContaining("/growth/content-performance/posts/7"),
    });
  });

  test("the overview of an account", async () => {
    fetchInstagramProfiles.mockResolvedValue([{ id: "p1", username: "shop", followers_count: 90, organic_account_id: "a1" }]);
    fetchInstagramPosts.mockResolvedValue([POST]);
    fetchInstagramFollowers.mockResolvedValue([{ followers_gained: 4 }]);
    const answer = await ORGANIC_TOOLS.get_organic_account_overview("me", { organic_account_id: "a1", from: "2026-12-01" }, CTX);
    expect(answer).toMatchObject({
      organicAccountId: "a1", username: "shop", followers: 90, followersGained: 4, from: "2026-12-01", to: null, postCount: 1,
      totals: { reach: 10, views: 20, likes: 1, comments: 2, saves: 3, shares: 4, reposts: 5 },
    });
    expect(answer.recentPosts[0]).toEqual({
      postId: "7", metaPostId: "ig7", caption: "Hello", reach: 10, views: 20, likes: 1, comments: 2, shares: 4, saves: 3,
      createdAt: "2026-12-01T10:00:00Z", link: expect.stringContaining("/posts/7"),
    });
  });
});
