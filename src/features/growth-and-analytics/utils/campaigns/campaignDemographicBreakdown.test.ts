import { describe, expect, test } from "bun:test";

import { buildCampaignDemographicTableView } from "@/features/growth-and-analytics/utils/campaigns/campaignDemographicBreakdown";
import type { AdDemographicInsight } from "@/services/growth/metaAdBreakdownService";

const cell = (patch: Partial<AdDemographicInsight>): AdDemographicInsight => ({
  spend: "10",
  impressions: "100",
  reach: "50",
  clicks: "2",
  ...patch,
});

describe("buildCampaignDemographicTableView", () => {
  test("totals cells and derives CPM and frequency", () => {
    const view = buildCampaignDemographicTableView(["age"], [cell({ age: "25-34" }), cell({ age: "18-24" })]);
    expect(view.total).toMatchObject({ spend: 20, impressions: 200, reach: 100, cpm: 100, frequency: 2 });
  });

  test("age rows follow the age order, unknown ages last", () => {
    const view = buildCampaignDemographicTableView(
      ["age"],
      [cell({ age: "65+" }), cell({ age: "weird" }), cell({ age: "18-24" })],
    );
    expect(view.rows.map((row) => row.age)).toEqual(["18-24", "65+", "weird"]);
  });

  test("gender rows use labels in the gender order", () => {
    const view = buildCampaignDemographicTableView(
      ["gender"],
      [cell({ gender: "unknown" }), cell({ gender: "Female" }), cell({ gender: "male" })],
    );
    expect(view.rows.map((row) => row.gender)).toEqual(["Male", "Female", "Uncategorised"]);
  });

  test("placement rows use labels and sort by impressions", () => {
    const view = buildCampaignDemographicTableView(
      ["placement"],
      [
        cell({ platform_position: "feed", impressions: "10" }),
        cell({ platform_position: "instagram_reels", impressions: "500" }),
        cell({ platform_position: "some_new_spot", impressions: "50" }),
      ],
    );
    expect(view.rows.map((row) => row.placement)).toEqual(["Instagram Reels", "Some New Spot", "Feed"]);
  });

  test("age + gender adds an All row per age, from the summary insights when given", () => {
    const view = buildCampaignDemographicTableView(
      ["age", "gender"],
      [cell({ age: "25-34", gender: "female" }), cell({ age: "25-34", gender: "male" }), cell({ age: "18-24", gender: "male" })],
      [cell({ age: "25-34", spend: "99" })],
    );
    expect(view.rows.map((row) => [row.id, row.gender, row.isAgeSummary])).toEqual([
      ["18-24-all", "All", true],
      ["18-24-male", "Male", false],
      ["25-34-all", "All", true],
      ["25-34-male", "Male", false],
      ["25-34-female", "Female", false],
    ]);
    expect(view.rows[2].metrics.spend).toBe(99);
    expect(view.rows[0].metrics.spend).toBe(10);
  });

  test("drops rows with no delivery and no results; no breakdown gives no rows", () => {
    const view = buildCampaignDemographicTableView([], [cell({ spend: "0", impressions: "0", clicks: "0" })]);
    expect(view.rows).toEqual([]);
    expect(view.total.spend).toBe(0);
  });
});
