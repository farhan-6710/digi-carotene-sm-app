import { describe, expect, test } from "bun:test";

import type { SaveBenchmarkInput } from "@/features/growth-and-analytics/types/benchmarks";
import { toBenchmarkInsertColumns } from "@/services/growth/benchmarkColumns";

const INPUT: SaveBenchmarkInput = {
  adAccountId: "acc",
  campaignId: "camp",
  platform: "meta_ads",
  mode: "manual",
  values: { cost_per_result: 100 },
  currency: "INR",
  requireApproval: false,
  createdBy: "user",
  bestWindows: [{ start: "2026-10-12", end: "2026-10-18" }],
};

describe("toBenchmarkInsertColumns", () => {
  test("fills defaults and converts windows to dateranges", () => {
    const columns = toBenchmarkInsertColumns(INPUT, "active");
    expect(columns).toMatchObject({
      ad_account_id: "acc",
      campaign_id: "camp",
      method: null,
      locked_kpis: [],
      eligible_windows: 0,
      excluded: {},
      auto_advance: false,
      suggest_updates: true,
      best_windows: ["[2026-10-12,2026-10-19)"],
    });
  });

  test("active rows are approved by the creator now", () => {
    const columns = toBenchmarkInsertColumns(INPUT, "active");
    expect(columns.approved_by).toBe("user");
    expect(columns.approved_at).not.toBeNull();
  });

  test("pending rows have no approval", () => {
    const columns = toBenchmarkInsertColumns(INPUT, "pending");
    expect(columns.approved_by).toBeNull();
    expect(columns.approved_at).toBeNull();
  });
});
