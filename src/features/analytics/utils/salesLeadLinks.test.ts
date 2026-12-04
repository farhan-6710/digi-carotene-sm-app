import { describe, expect, test } from "bun:test";

import { buildSalesLeadsLink } from "@/features/analytics/utils/salesLeadLinks";

const period = { from: new Date(2026, 9, 1), to: new Date(2026, 11, 31, 23, 59) };

describe("sales dashboard → leads list links", () => {
  test("uses the leads list preset for This month", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: ["o1", "o2"], sources: [] }, period, isThisMonth: true },
      { stages: ["won"], dateField: "moved" },
    );
    expect(link).toBe("/team-portal/crm/leads?stage=won&owner=o1%2Co2&moved=this_month");
  });

  test("other periods send an explicit created range; row overrides win", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: [], sources: ["meta_ads"] }, period, isThisMonth: false },
      { source: "referral", dateField: "created" },
    );
    expect(link).toBe("/team-portal/crm/leads?source=referral&created_from=2026-10-01&created_to=2026-12-31");
  });

  test("right-now numbers ignore the period", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: [], sources: [] }, period: null, isThisMonth: false },
      { followUp: "overdue" },
    );
    expect(link).toBe("/team-portal/crm/leads?followUp=overdue");
  });
});
