import { beforeEach, describe, expect, test, vi } from "vitest";

import { fetchCampaigns } from "@/services/growth/adNumbersService";
import { fetchInstagramFollowers, fetchInstagramPosts, fetchInstagramProfiles } from "@/services/growth/instagramService";
import { loadReportSection } from "@/utils/analytics-reports/client-report/loadReportSection";

vi.mock("@/services/growth/adNumbersService");
vi.mock("@/services/growth/instagramService");

const PERIOD = { from: "2026-11-01", to: "2026-11-30" };
const POST = {
  id: 1, media_type: "IMAGE", caption: "Hi", created_at: "2026-11-05T10:00:00Z", reach: 100, impressions: 150, likes: 9,
  comments: 1, saves: 0, shares: 0, reposts: 0,
};
const DAY = {
  campaign_id: "c1", campaign_name: "Offer", metric_date: "2026-11-01", spend: 100, impressions: 1000, reach: 0, clicks: 10,
  conversions: 2, conversion_value: 0, video_views: 0, local_shop_visits: 0, local_website_visits: 0,
  local_direction_views: 0, local_calls: 3, local_orders: 0, local_menu_views: 0, local_other_actions: 0,
};
const account = (platform, changes) => ({
  id: "a", account_name: "Lotus", platform, followers: 40, currency_code: "INR", last_synced_at: "2026-12-10T08:00:00Z", ...changes,
});
const load = (platform, changes) => loadReportSection(account(platform, changes), PERIOD);
const statsOf = (section) => Object.fromEntries(section.stats.map((stat) => [stat.label, stat.value]));
const textsOf = (section) => section.notes.map((note) => note.text);

beforeEach(() => {
  vi.resetAllMocks();
  fetchInstagramProfiles.mockResolvedValue([{ id: "p-a", organic_account_id: "a", followers_count: 90 }]);
  fetchInstagramPosts.mockResolvedValue([POST, { ...POST, id: 2, reach: 300 }]);
  fetchInstagramFollowers.mockResolvedValue([{ date: "2026-11-01", followers_gained: 3 }, { date: "2026-11-02", followers_gained: 2 }]);
});

describe("an Instagram account", () => {
  test("has the numbers of its posts and followers in the period, and nothing is missing", async () => {
    const section = await load("instagram");
    expect(statsOf(section)).toMatchObject({ "Followers now": "90", "Followers gained": "5", Posts: "2", Reach: "400", Likes: "18" });
    expect(fetchInstagramPosts).toHaveBeenCalledWith("p-a", PERIOD);
    expect(section.table.rows.map((row) => row.id)).toEqual([2, 1]);
    expect(section.notes).toEqual([]);
  });

  test("says from which day the gained followers are, when the first days are missing", async () => {
    fetchInstagramFollowers.mockResolvedValue([{ date: "2026-11-11", followers_gained: 3 }]);
    expect((await load("instagram")).stats).toContainEqual({ label: "Followers gained", value: "3", detail: "from 11 Nov 2026" });
  });

  test("without posts and follower days shows no 0, but says what is missing", async () => {
    fetchInstagramPosts.mockResolvedValue([]);
    fetchInstagramFollowers.mockResolvedValue([]);
    const section = await load("instagram");
    expect(statsOf(section)).toEqual({ "Followers now": "90" });
    expect(section.table).toBe(null);
    expect(textsOf(section)).toEqual(["No posts were published in this period.", "Followers gained are not available for this period."]);
  });

  test("an old refetch never says that there were no posts", async () => {
    fetchInstagramPosts.mockResolvedValue([]);
    expect(textsOf(await load("instagram", { last_synced_at: "2026-11-10T08:00:00Z" }))).toEqual(["Numbers up to 10 Nov 2026."]);
  });

  test("days before the 90 stored ones are named", async () => {
    expect(textsOf(await load("instagram", { last_synced_at: "2027-02-05T08:00:00Z" }))).toContain("Posts before 8 Nov 2026 are not included.");
  });

  test("a caption with only emoji shows the kind of post, and a long one is cut after a word", async () => {
    fetchInstagramPosts.mockResolvedValue([{ ...POST, caption: "\u{1F525}" }, { ...POST, id: 2, caption: "word ".repeat(40) }]);
    const names = (await load("instagram")).table.rows.map((row) => row.name);
    expect(names[0]).toBe("Image");
    expect(names[1]).toMatch(/^(word )+word\.\.\.$/);
  });

  test("fails when its numbers do not load", async () => {
    fetchInstagramPosts.mockRejectedValue(new Error("No connection"));
    await expect(load("instagram")).rejects.toThrow("No connection");
  });
});

test("a Facebook page and an account without a profile have only their followers, with a note", async () => {
  fetchInstagramProfiles.mockResolvedValue([]);
  for (const platform of ["facebook", "instagram"]) {
    const section = await load(platform);
    expect(statsOf(section)).toEqual({ "Followers now": "40" });
    expect(section.notes).toHaveLength(1);
  }
  expect((await load("facebook", { followers: null })).stats).toEqual([]);
});

describe("an ad account", () => {
  test("adds up its days and lists every campaign, the highest spend first", async () => {
    fetchCampaigns.mockResolvedValue([DAY, DAY, { ...DAY, campaign_id: "c2", campaign_name: "Brand", spend: 900, impressions: 0, clicks: 0 }]);
    const section = await load("meta_ads");
    expect(statsOf(section)).toMatchObject({ "Total Spend": "₹1,100", Conversions: "6", CTR: "1.0%", Calls: "9" });
    expect(section.table.rows.map((row) => [row.name, row.values[3]])).toEqual([["Brand", "—"], ["Offer", "1.0%"]]);
  });

  test("leaves out what is not in the data, such as the reach of Google", async () => {
    fetchCampaigns.mockResolvedValue([DAY]);
    const stats = statsOf(await load("google_ads"));
    expect(stats).not.toHaveProperty("Reach");
    expect(stats).not.toHaveProperty("Frequency");
  });

  test("without numbers says why", async () => {
    fetchCampaigns.mockResolvedValue([]);
    expect(textsOf(await load("meta_ads"))).toEqual(["No ads ran in this period."]);
    expect(textsOf(await load("meta_ads", { last_synced_at: null }))).toEqual(["No numbers are loaded yet."]);
    expect(textsOf(await load("meta_ads", { last_synced_at: "2027-04-01T08:00:00Z" }))).toEqual(["No numbers are stored for this period."]);
  });
});
