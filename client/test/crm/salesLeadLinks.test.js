import { describe, expect, test } from "vitest";

import { filterLeads } from "@/utils/crm/leadListFilterUtils";
import { parseLeadFilters } from "@/utils/crm/leadListParams";
import { buildSalesLeadsLink } from "@/utils/crm/salesLeadLinks";
import { makeTestLead } from "./leadTestFixtures";

const period = { from: new Date(2026, 9, 1), to: new Date(2026, 11, 31, 23, 59) };

describe("sales dashboard → leads list links", () => {
  test("sends the owners and the exact dates of the period", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: ["o1", "o2"], sources: [] }, period },
      { stages: ["won"], dateField: "moved" },
    );
    expect(link).toBe("/team-portal/leads?stage=won&owner=o1%2Co2&moved=2026-10-01_2026-12-31");
  });

  test("the source of a row wins over the filter", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: [], sources: ["meta_ads"] }, period },
      { source: "referral", dateField: "created" },
    );
    expect(link).toBe("/team-portal/leads?source=referral&created=2026-10-01_2026-12-31");
  });

  test("right-now numbers ignore the period", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: [], sources: [] }, period: null },
      { followUp: "overdue" },
    );
    expect(link).toBe("/team-portal/leads?followUp=overdue");
  });

  test("the list shows exactly the leads of the period, with its first and last minute", () => {
    const leads = [
      makeTestLead({ id: "before", created_at: new Date(2026, 8, 30, 23, 59).toISOString() }),
      makeTestLead({ id: "first", created_at: new Date(2026, 9, 1, 0, 0).toISOString() }),
      makeTestLead({ id: "last", created_at: new Date(2026, 11, 31, 23, 59).toISOString() }),
      makeTestLead({ id: "after", created_at: new Date(2027, 0, 1, 0, 0).toISOString() }),
    ];
    const link = buildSalesLeadsLink({ filters: { ownerIds: [], sources: [] }, period }, { dateField: "created" });
    const filters = parseLeadFilters(new URL(link, "https://example.com").searchParams);
    expect(filterLeads(leads, filters, null).map((lead) => lead.id)).toEqual(["first", "last"]);
  });

  test("the row No source opens only leads without a source", () => {
    const leads = [makeTestLead({ id: "none" }), makeTestLead({ id: "ads", source: "meta_ads" })];
    const link = buildSalesLeadsLink({ filters: { ownerIds: [], sources: [] }, period: null }, { source: null });
    const filters = parseLeadFilters(new URL(link, "https://example.com").searchParams);
    expect(filterLeads(leads, filters, null).map((lead) => lead.id)).toEqual(["none"]);
  });
});
