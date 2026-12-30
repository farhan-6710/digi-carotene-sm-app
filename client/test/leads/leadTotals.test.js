import { describe, expect, test } from "vitest";

import { DEFAULT_STAGE_CONFIG, LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";
import { dealTotalsCard, pipelineTotals, stageGroupOf, wonThisMonth } from "@/utils/leads/leadTotals";
import { makeTestLead } from "./leadTestFixtures";

describe("the numbers of the leads", () => {
  test("finds the group of stages regardless of stage order", () => {
    const reversed = [...LEAD_STATUS_STAGES.active].reverse();

    expect(stageGroupOf(reversed)).toBe("active");
    expect(stageGroupOf([])).toBe("all");
    expect(stageGroupOf(["new"])).toBeNull();
  });

  test("weights pipeline value by stage win %", () => {
    const leads = [makeTestLead({ stage: "proposal_sent", expected_value_monthly: 10000 })];

    expect(pipelineTotals(leads, DEFAULT_STAGE_CONFIG)).toEqual({
      count: 1,
      value: { monthly: 10000, oneTime: 0 },
      weighted: { monthly: 7500, oneTime: 0 },
    });
  });

  test("keeps one-time project values apart from monthly retainers", () => {
    const leads = [
      makeTestLead({ stage: "won", expected_value_monthly: 20000 }),
      makeTestLead({ stage: "won", expected_value_monthly: 150000, deal_type: "one_time" }),
    ];

    expect(pipelineTotals(leads, DEFAULT_STAGE_CONFIG).value).toEqual({ monthly: 20000, oneTime: 150000 });
  });

  test("a number card shows the monthly value big and names the one-time value next to it", () => {
    expect(dealTotalsCard({ monthly: 20000, oneTime: 150000 })).toEqual({
      value: "₹20,000",
      description: "a month + ₹1,50,000 one-time",
    });
    expect(dealTotalsCard({ monthly: 0, oneTime: 150000 })).toEqual({ value: "₹1,50,000", description: "one-time" });
    expect(dealTotalsCard({ monthly: 0, oneTime: 0 })).toEqual({ value: "₹0", description: "a month" });
  });

  test("counts only wins moved this month", () => {
    const now = new Date("2026-12-08T10:00:00Z");
    const leads = [
      makeTestLead({ stage: "won", stage_changed_at: "2026-12-02T10:00:00Z" }),
      makeTestLead({ stage: "won", stage_changed_at: "2026-11-20T10:00:00Z" }),
    ];

    expect(wonThisMonth(leads, now)).toHaveLength(1);
  });
});
