import { expect, test } from "vitest";

import { buildAdItemDetails } from "@/utils/results/campaigns/adItemDetails";

const VIEW = { account_name: "Main account", campaign_id: "c1", adset_id: "s1", ad_id: "a1", reach: 1000, objective: null };
const labels = (level, isGoogle) => buildAdItemDetails(level, VIEW, isGoogle).map((detail) => detail.label);

test("an ad set and an ad show their own ID, with the word of the platform", () => {
  expect(buildAdItemDetails("adset", VIEW, false).at(-1)).toEqual({ label: "Ad set ID", value: "s1" });
  expect(buildAdItemDetails("adset", VIEW, true).at(-1)).toEqual({ label: "Ad group ID", value: "s1" });
  expect(buildAdItemDetails("ad", VIEW, false).at(-1)).toEqual({ label: "Ad ID", value: "a1" });
});

test("Google has no reach", () => {
  expect(labels("ad", false)).toEqual(["Reach", "Ad account", "Ad ID"]);
  expect(labels("ad", true)).toEqual(["Ad account", "Ad ID"]);
});

test("a campaign shows its goal and its ID", () => {
  expect(labels("campaign", false)).toEqual(["Goal", "Ad account", "Campaign ID"]);
});
