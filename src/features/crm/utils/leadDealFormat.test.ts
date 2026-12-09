import { describe, expect, test } from "bun:test";

import { formatDealTotals, formatDealValue } from "@/features/crm/utils/leadListFormatUtils";

describe("deal value formatting", () => {
  test("labels a retainer per month and a project as one-time", () => {
    expect(formatDealValue({ expected_value_monthly: 25000, deal_type: "retainer" })).toBe("₹25,000/mo");
    expect(formatDealValue({ expected_value_monthly: 150000, deal_type: "one_time" })).toBe("₹1,50,000 one-time");
  });

  test("is empty when no amount is set", () => {
    expect(formatDealValue({ expected_value_monthly: null, deal_type: "retainer" })).toBe("");
  });

  test("shows only the non-zero parts of a total", () => {
    expect(formatDealTotals({ monthly: 80000, oneTime: 0 })).toBe("₹80,000/mo");
    expect(formatDealTotals({ monthly: 80000, oneTime: 200000 })).toBe("₹80,000/mo + ₹2,00,000 one-time");
    expect(formatDealTotals({ monthly: 0, oneTime: 0 })).toBe("₹0");
  });
});
