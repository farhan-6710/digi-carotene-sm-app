import { describe, expect, test } from "bun:test";

import { formatGoogleKpiValue } from "@/features/growth-and-analytics/utils/campaigns/googleKpiFormat";
import { formatNumber, formatPercent } from "@/features/growth-and-analytics/utils/shared/formatters";

describe("formatGoogleKpiValue", () => {
  test("shows a dash for missing values", () => {
    expect(formatGoogleKpiValue("number", null, "INR")).toBe("—");
    expect(formatGoogleKpiValue("percent", Number.NaN, "INR")).toBe("—");
  });

  test("formats by kind", () => {
    expect(formatGoogleKpiValue("percent", 12.5, "INR")).toBe(formatPercent(12.5));
    expect(formatGoogleKpiValue("number", 1234, "INR")).toBe(formatNumber(1234));
  });
});
