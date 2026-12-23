import { describe, expect, test } from "vitest";

import { buildAdNumberCards, buildAttentionCard } from "@/utils/growth/campaigns/adNumberCards";
import { filterCampaigns } from "@/utils/growth/campaigns/filterCampaigns";

const CAMPAIGNS = [
  { id: "1", name: "Summer", status: "Active", gapStatus: "off_track" },
  { id: "2", name: "Winter", status: "Paused", gapStatus: "off_track" },
  { id: "3", name: "Autumn", status: "Active", gapStatus: null },
];
const NO_FILTERS = { search: "", status: "all", result: "all" };
const idsOf = (filters) => filterCampaigns(CAMPAIGNS, { ...NO_FILTERS, ...filters }).map((one) => one.id);

describe("campaigns that need attention", () => {
  test("only active campaigns count, and the card shows the same ones as its filter", () => {
    expect(buildAttentionCard(CAMPAIGNS, "?x", false)).toMatchObject({ value: "1", href: "?x" });
    expect(idsOf({ status: "Active", result: "off_track" })).toEqual(["1"]);
  });

  test("the card is no link when there is nothing to show", () => {
    expect(buildAttentionCard([], "?x", false)).toMatchObject({ value: "0", href: null });
  });

  test("the search ignores capitals, and an unknown result is not enough data", () => {
    expect(idsOf({ search: " WIN " })).toEqual(["2"]);
    expect(idsOf({ result: "not_enough_data" })).toEqual(["3"]);
  });
});

test("the number cards show a dash or 0 when nothing was spent", () => {
  const cards = buildAdNumberCards({ spend: 0, impressions: 0, clicks: 0, conversions: 0 }, "INR", "in 0 days");
  expect(cards.map((card) => card.value)).toEqual(["₹0", "0", "—", "0.0%"]);
});
