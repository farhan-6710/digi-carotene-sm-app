import { describe, expect, test } from "bun:test";

import { DEFAULT_STAGE_CONFIG } from "@/features/crm/constants/leadStages";
import { LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import { pipelineTotals, statusChipFor, wonThisMonth } from "@/features/crm/utils/leadSummaryUtils";
import { makeTestLead } from "@/features/crm/utils/leadTestFixtures";

describe("leadSummaryUtils", () => {
  test("matches a status chip regardless of stage order", () => {
    const reversed = [...LEAD_STATUS_STAGES.active].reverse();

    expect(statusChipFor(reversed)).toBe("active");
    expect(statusChipFor([])).toBe("all");
    expect(statusChipFor(["new"])).toBeNull();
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

  test("counts only wins moved this month", () => {
    const now = new Date("2026-12-08T10:00:00Z");
    const leads = [
      makeTestLead({ stage: "won", stage_changed_at: "2026-12-02T10:00:00Z" }),
      makeTestLead({ stage: "won", stage_changed_at: "2026-11-20T10:00:00Z" }),
    ];

    expect(wonThisMonth(leads, now)).toHaveLength(1);
  });
});
