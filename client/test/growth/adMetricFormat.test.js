import { describe, expect, test } from "vitest";

import { formatAdMetric } from "@/utils/growth/campaigns/dailyMetricsUtils";

const METRICS = { spend: 70, impressions: 200, reach: 100, clicks: 3, cpm: 0, frequency: 2, conversions: 7 };

describe("formatAdMetric", () => {
  test("the click rate comes from clicks and impressions, and is 0 without impressions", () => {
    expect(formatAdMetric(METRICS, "ctr", "INR")).toBe("1.5%");
    expect(formatAdMetric({ ...METRICS, impressions: 0 }, "ctr", "INR")).toBe("0.0%");
  });

  test("the cost per conversion is a dash without conversions", () => {
    expect(formatAdMetric(METRICS, "cost_per_conversion", "INR")).toBe("₹10.00");
    expect(formatAdMetric({ ...METRICS, conversions: 0 }, "cost_per_conversion", "INR")).toBe("—");
  });

  test("Google can count parts of a conversion", () => {
    expect(formatAdMetric({ ...METRICS, conversions: 0.4 }, "conversions", "INR")).toBe("0.4");
  });
});
