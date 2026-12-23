import { describe, expect, test } from "vitest";

import { getDayTotals } from "../assistant/totals";
import { matches, text, withAdAccount, withOrganicAccount } from "../assistant/toolValues";

describe("assistant tool args", () => {
  test("text trims and ignores blanks and non-strings", () => {
    expect(text({ q: "  hi " }, "q")).toBe("hi");
    expect(text({ q: "  " }, "q")).toBeUndefined();
    expect(text({ q: 3 }, "q")).toBeUndefined();
  });

  test("matches needs every word, any order, any case", () => {
    expect(matches("Diwali Leads Campaign", "leads diwali")).toBe(true);
    expect(matches("Diwali Leads", "sale")).toBe(false);
    expect(matches("Anything", undefined)).toBe(true);
  });

  test("links open the page with the right account", () => {
    expect(withAdAccount("/c/1", "a")).toBe("/c/1?adAccount=a");
    expect(withOrganicAccount("/c/1", "o")).toBe("/c/1?account=o");
  });

  test("totals are rounded, and nothing is divided by 0", () => {
    const day = { spend: 0.1, impressions: 3, reach: 2, clicks: 1, conversions: 0 };
    expect(getDayTotals([day, { ...day, spend: 0.2 }])).toEqual({
      days: 2, spend: 0.3, impressions: 6, reach: 4, clicks: 2, conversions: 0, ctr: 33.33, cpc: 0.15, cpa: 0,
    });
    expect(getDayTotals([])).toMatchObject({ days: 0, spend: 0, ctr: 0, cpc: 0, cpa: 0 });
  });
});
