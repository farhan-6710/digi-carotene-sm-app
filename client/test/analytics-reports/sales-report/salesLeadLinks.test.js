import { describe, expect, test } from "vitest";

import { filterLeadsByHistory } from "@/utils/leads/leadHistoryFilter";
import { filterLeads } from "@/utils/leads/matchingLeads";
import { parseLeadFilters } from "@/utils/leads/leadListParams";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";
import { makeTestLead } from "../../leads/leadTestFixtures";

const period = { from: new Date(2026, 9, 1), to: new Date(2026, 11, 31, 23, 59) };

describe("sales dashboard → leads list links", () => {
  test("sends the owners and the exact dates of the period", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: ["o1", "o2"], sources: [] }, period },
      { becameInPeriod: ["won"] },
    );
    expect(link).toBe("/team-portal/leads?owner=o1%2Co2&became=won&became_in=2026-10-01_2026-12-31");
  });

  test("the source of a row wins over the filter", () => {
    const link = buildSalesLeadsLink(
      { filters: { ownerIds: [], sources: ["meta_ads"] }, period },
      { source: "referral", createdInPeriod: true },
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
    const link = buildSalesLeadsLink({ filters: { ownerIds: [], sources: [] }, period }, { createdInPeriod: true });
    const filters = parseLeadFilters(new URL(link, "https://example.com").searchParams);
    expect(filterLeads(leads, filters, null).map((lead) => lead.id)).toEqual(["first", "last"]);
  });

  test("the row No source opens only leads without a source", () => {
    const leads = [makeTestLead({ id: "none" }), makeTestLead({ id: "ads", source: "meta_ads" })];
    const link = buildSalesLeadsLink({ filters: { ownerIds: [], sources: [] }, period: null }, { source: null });
    const filters = parseLeadFilters(new URL(link, "https://example.com").searchParams);
    expect(filterLeads(leads, filters, null).map((lead) => lead.id)).toEqual(["none"]);
  });

  test("a lead that was lost later stays in the list of Qualified but not in that of Won, as in the numbers", () => {
    const at = (month, day) => new Date(2026, month, day).toISOString();
    const lead = (id, stage) => makeTestLead({ id, stage, created_at: at(9, 5) });
    const leads = [lead("lost-after-qualified", "lost"), lead("lost-after-won", "lost"), lead("lost-early", "lost"), lead("won-later", "won")];
    const history = [
      { lead_id: "lost-after-qualified", to_stage: "qualified", changed_at: at(9, 6) },
      { lead_id: "lost-after-won", to_stage: "won", changed_at: at(10, 1) },
      { lead_id: "lost-early", to_stage: "contacted", changed_at: at(9, 7) },
      { lead_id: "won-later", to_stage: "won", changed_at: new Date(2027, 0, 4).toISOString() },
    ];
    const idsOf = (options) => {
      const link = buildSalesLeadsLink({ filters: { ownerIds: [], sources: [] }, period }, options);
      const filters = parseLeadFilters(new URL(link, "https://example.com").searchParams);
      return filterLeads(filterLeadsByHistory(leads, history, filters), filters, null).map(({ id }) => id);
    };
    expect(idsOf({ reached: "qualified", createdInPeriod: true })).toEqual(["lost-after-qualified", "lost-after-won", "won-later"]);
    expect(idsOf({ stages: ["won"], becameInPeriod: ["won"] })).toEqual([]);
  });
});
