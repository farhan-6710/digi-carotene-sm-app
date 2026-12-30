import { describe, expect, test } from "vitest";

import { getAdResultNumbers, getAdResultTitle } from "@/utils/results/campaigns/adResult";

const view = { dailyRows: [{}], spend: 807, impressions: 3300, clicks: 66, conversions: 11, currency_code: "INR" };

describe("the result of a campaign, ad set or ad", () => {
  test("says in one line what it brought for the money", () => {
    expect(getAdResultTitle(view)).toBe("11 conversions for ₹807");
    expect(getAdResultTitle({ ...view, conversions: 1 })).toBe("1 conversion for ₹807");
    expect(getAdResultTitle({ ...view, conversions: 0 })).toBe("No conversions yet for ₹807");
    expect(getAdResultTitle({ ...view, dailyRows: [] })).toBe("Nothing ran in this period");
  });

  test("never divides by 0", () => {
    const values = getAdResultNumbers({ ...view, impressions: 0, clicks: 0, conversions: 0 }).map(({ value }) => value);
    expect(values).toEqual(["—", "0.0%", "0"]);
    expect(getAdResultNumbers(view).map(({ value }) => value)).toEqual(["₹73.36", "2.0%", "66"]);
  });
});
