import { describe, expect, test } from "vitest";

import { orderBreakdowns } from "../results/adBreakdown";
import { toCell } from "../results/breakdownNumbers";
import { buildBreakdown } from "../results/breakdownRows";

const cell = (patch) => ({ spend: "10", impressions: "100", reach: "50", clicks: "2", ...patch });
const build = (breakdowns, insights, byAge = []) => {
  const toCells = (list) => list.map((insight) => toCell(insight)).filter(Boolean);
  return buildBreakdown(breakdowns, toCells(insights), toCells(byAge));
};

test("placement alone wins; age comes before gender", () => {
  expect(orderBreakdowns(["gender", "placement", "age"])).toEqual(["placement"]);
  expect(orderBreakdowns(["gender", "age"])).toEqual(["age", "gender"]);
  expect(orderBreakdowns([])).toEqual([]);
});

describe("the table of a breakdown", () => {
  test("totals cells and derives CPM and frequency", () => {
    const { total } = build(["age"], [cell({ age: "25-34" }), cell({ age: "18-24" })]);
    expect(total).toMatchObject({ spend: 20, impressions: 200, reach: 100, cpm: 100, frequency: 2 });
  });

  test("age rows follow the age order, unknown ages last", () => {
    const { rows } = build(["age"], [cell({ age: "65+" }), cell({ age: "weird" }), cell({ age: "18-24" })]);
    expect(rows.map((row) => row.age)).toEqual(["18-24", "65+", "weird"]);
  });

  test("gender rows use labels in the gender order", () => {
    const { rows } = build(["gender"], [cell({ gender: "unknown" }), cell({ gender: "Female" }), cell({ gender: "male" })]);
    expect(rows.map((row) => row.gender)).toEqual(["Male", "Female", "Uncategorised"]);
  });

  test("placement rows use labels and sort by impressions", () => {
    const { rows } = build(
      ["placement"],
      [
        cell({ platform_position: "feed", impressions: "10" }),
        cell({ platform_position: "instagram_reels", impressions: "500" }),
        cell({ platform_position: "some_new_spot", impressions: "50" }),
      ],
    );
    expect(rows.map((row) => row.placement)).toEqual(["Instagram Reels", "Some New Spot", "Feed"]);
  });

  test("age + gender adds an All row per age, from the summary insights when given", () => {
    const { rows } = build(
      ["age", "gender"],
      [
        cell({ age: "25-34", gender: "female" }),
        cell({ age: "25-34", gender: "male" }),
        cell({ age: "18-24", gender: "male" }),
      ],
      [cell({ age: "25-34", spend: "99" })],
    );
    expect(rows.map((row) => [row.id, row.age, row.gender, row.isAgeSummary])).toEqual([
      ["18-24-all", "18-24", "All", true],
      ["18-24-male", null, "Male", false],
      ["25-34-all", "25-34", "All", true],
      ["25-34-male", null, "Male", false],
      ["25-34-female", null, "Female", false],
    ]);
    expect(rows[2].metrics.spend).toBe(99);
    expect(rows[0].metrics.spend).toBe(10);
  });

  test("drops rows with no delivery and no results; no breakdown gives no rows", () => {
    const { rows, total } = build([], [cell({ spend: "0", impressions: "0", clicks: "0" })]);
    expect(rows).toEqual([]);
    expect(total.spend).toBe(0);
  });
});
