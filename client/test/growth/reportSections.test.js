import { beforeEach, describe, expect, test, vi } from "vitest";

import { fetchCampaigns } from "@/services/growth/adNumbersService";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { fetchInstagramFollowers, fetchInstagramPosts, fetchInstagramProfiles } from "@/services/growth/instagramService";
import { buildCustomReport } from "@/utils/growth/reports/buildCustomReport";

vi.mock("@/services/growth/adNumbersService");
vi.mock("@/services/growth/growthAccountsService");
vi.mock("@/services/growth/instagramService");

const PERIOD = { from: "2026-12-01", to: "2026-12-31" };
const POST = {
  id: 1, media_type: "IMAGE", caption: "Hi", reach: 100, impressions: 150, likes: 9, comments: 1, saves: 0, shares: 0, reposts: 0,
};
const account = (id, changes) => ({ id, account_name: id, platform: "instagram", followers: 40, client_name: "Acme", ...changes });
const organicReport = (...accountIds) => buildCustomReport({ kind: "organic", accountIds, ...PERIOD });
const statsOf = (section) => Object.fromEntries(section.stats.map((stat) => [stat.label, stat.value]));

beforeEach(() => {
  vi.resetAllMocks();
  fetchOrganicAccounts.mockResolvedValue([account("a"), account("b"), account("page", { platform: "facebook" })]);
  fetchInstagramProfiles.mockResolvedValue([{ id: "p-a", organic_account_id: "a", followers_count: 90 }]);
  fetchInstagramPosts.mockResolvedValue([POST, POST]);
  fetchInstagramFollowers.mockResolvedValue([{ followers_gained: 3 }, { followers_gained: 2 }]);
});

describe("a report about organic accounts", () => {
  test("has the numbers of the posts and followers in the period", async () => {
    const { sections } = await organicReport("a");
    expect(statsOf(sections[0])).toMatchObject({ "Followers gained": "5", "Current followers": "90", "Posts in range": "2", Reach: "200", Likes: "18" });
    expect(fetchInstagramPosts).toHaveBeenCalledWith("p-a", PERIOD);
    expect(sections[0].topPosts).toHaveLength(2);
  });

  test("a Facebook page and an account without a profile show only their followers, with a note", async () => {
    const { sections } = await organicReport("b", "page");
    expect(sections.map((section) => section.stats)).toEqual([[{ label: "Followers", value: "40" }], [{ label: "Page followers", value: "40" }]]);
    expect(sections[0].note).toBe("Instagram profile not linked yet.");
    expect(sections[1].note).toContain("live Facebook posts");
  });

  test("fails as a whole when one account fails", async () => {
    fetchInstagramPosts.mockRejectedValue(new Error("No connection"));
    await expect(organicReport("b", "a")).rejects.toThrow("No connection");
  });

  test("fails when a chosen account is gone, so it is never missing without a word", async () => {
    await expect(organicReport("a", "gone")).rejects.toThrow("no longer available");
  });
});

describe("a report about ad accounts", () => {
  test("reads the accounts one after another, and says so when there are no numbers", async () => {
    fetchAdAccounts.mockResolvedValue([account("x", { platform: "meta_ads" }), account("y", { platform: "meta_ads" })]);
    let running = 0;
    fetchCampaigns.mockImplementation(async () => {
      running += 1;
      expect(running).toBe(1);
      await Promise.resolve();
      running -= 1;
      return [];
    });
    const { sections } = await buildCustomReport({ kind: "ad", accountIds: ["x", "y"], ...PERIOD });
    expect(sections.map((section) => section.accountName)).toEqual(["x", "y"]);
    expect(sections[0].note).toContain("No campaign daily metrics");
  });
});
