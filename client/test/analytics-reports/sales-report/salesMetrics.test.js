import { describe, expect, test } from "vitest";

import {
  buildSalesMetrics,
  buildFollowUpHealth,
  buildRepActivity,
} from "@/utils/analytics-reports/sales-report/salesMetrics";
import {
  buildLostReasons,
  buildSalesFunnel,
  buildSalesKpis,
  buildSourcePerformance,
} from "@/utils/analytics-reports/sales-report/salesPipelineMetrics";
import { groupHistoryByLead, medianOrNull, previousPeriod } from "@/utils/analytics-reports/sales-report/salesPeriod";

// 3 Dec 2026, 19:23 IST.
const NOW = new Date("2026-12-03T13:53:00.000Z");
const DEC = { from: new Date("2026-12-01T00:00:00Z"), to: new Date("2026-12-31T23:59:59Z") };

function lead(id, patch = {}) {
  return {
    id,
    stage: "new",
    owner_id: "rep-a",
    source: "meta_ads",
    created_at: "2026-12-02T10:00:00Z",
    first_contacted_at: null,
    next_follow_up_at: null,
    expected_value_monthly: null,
    deal_type: "retainer",
    lost_reason: null,
    ...patch,
  };
}

const change = (lead_id, to_stage, changed_at) => ({
  lead_id,
  to_stage,
  changed_at,
});

describe("period helpers", () => {
  test("median of odd / even / empty lists", () => {
    expect(medianOrNull([5, 1, 3])).toBe(3);
    expect(medianOrNull([1, 2, 3, 4])).toBe(2.5);
    expect(medianOrNull([])).toBeNull();
  });

  test("previous period has the same length and ends before the start", () => {
    const prev = previousPeriod(DEC);
    expect(prev.to.getTime()).toBe(DEC.from.getTime() - 1);
    expect(prev.to.getTime() - prev.from.getTime()).toBe(DEC.to.getTime() - DEC.from.getTime());
  });
});

describe("KPIs", () => {
  const leads = [
    lead("a", { stage: "won", expected_value_monthly: 30000, first_contacted_at: "2026-12-02T11:00:00Z" }),
    lead("b", { stage: "lost", lost_reason: "price", first_contacted_at: "2026-12-02T13:00:00Z" }),
    lead("c", { created_at: "2026-11-20T10:00:00Z", stage: "won", expected_value_monthly: 20000 }),
    lead("d", { created_at: "2026-11-25T10:00:00Z" }),
  ];
  const history = [
    change("a", "won", "2026-12-04T10:00:00Z"),
    change("b", "lost", "2026-12-03T10:00:00Z"),
    change("c", "won", "2026-12-01T10:00:00Z"),
    change("c", "won", "2026-11-28T10:00:00Z"),
  ];

  test("new leads count created in period, with previous-period delta base", () => {
    const kpis = buildSalesKpis(leads, history, DEC);
    expect(kpis.newLeads).toBe(2);
    expect(kpis.previousNewLeads).toBe(2);
  });

  test("won = leads moved to won in the period that are still won, each once; win rate = won / (won + lost)", () => {
    const kpis = buildSalesKpis(leads, [...history, change("d", "won", "2026-12-02T10:00:00Z"), change("a", "won", "2026-12-05T10:00:00Z")], DEC);
    expect(kpis.won).toBe(2);
    expect(kpis.lost).toBe(1);
    expect(kpis.winRate).toBeCloseTo(2 / 3);
    expect(kpis.wonValue).toEqual({ monthly: 50000, oneTime: 0 });
  });

  test("speed to lead is the median hours to first contact; sales cycle median days to won", () => {
    const kpis = buildSalesKpis(leads, history, DEC);
    expect(kpis.speedToLeadHours).toBe(2);
    expect(kpis.salesCycleDays).toBe(6.5);
  });

  test("All time has no previous period", () => {
    expect(buildSalesKpis(leads, history, null).previousNewLeads).toBeNull();
  });
});

describe("funnel and sources", () => {
  const cohort = [
    lead("a", { stage: "won", expected_value_monthly: 10000 }),
    lead("b", { stage: "qualified", source: "referral" }),
    lead("c", { stage: "lost", source: "referral" }),
    lead("d"),
  ];
  const historyByLead = groupHistoryByLead([
    change("c", "contacted", "2026-12-02T12:00:00Z"),
    change("c", "lost", "2026-12-03T12:00:00Z"),
  ]);

  test("reaching a later stage counts for the earlier ones; drop % vs previous step", () => {
    const funnel = buildSalesFunnel(cohort, historyByLead);
    expect(funnel.map((step) => step.count)).toEqual([4, 3, 3, 2, 1, 1, 1, 1]);
    expect(funnel[0].dropPct).toBeNull();
    expect(funnel[1].dropPct).toBe(25);
  });

  test("a step after an empty step has no drop", () => {
    const drops = buildSalesFunnel([lead("a")], new Map()).map((step) => step.dropPct);
    expect(drops).toEqual([null, 100, 0, 0, 0, 0, 0, 0]);
    expect(buildSalesFunnel([], new Map())[1]).toEqual({ stage: "attempting", count: 0, dropPct: 0 });
  });

  test("source table sorted by won value", () => {
    const rows = buildSourcePerformance(cohort, historyByLead);
    expect(rows[0]).toEqual({ source: "meta_ads", leads: 2, qualified: 1, won: 1, winRate: 1, wonValue: { monthly: 10000, oneTime: 0 } });
    expect(rows[1]).toMatchObject({ source: "referral", leads: 2, qualified: 1, won: 0, winRate: 0 });
  });
});

describe("follow-up health, reps and lost reasons", () => {
  const leads = [
    lead("over", { next_follow_up_at: "2026-12-03T10:00:00Z" }),
    lead("today", { next_follow_up_at: "2026-12-03T16:00:00Z" }),
    lead("tomorrow", { next_follow_up_at: "2026-12-04T05:00:00Z" }),
    lead("none"),
    lead("closed", { stage: "won" }),
  ];

  test("overdue, due later today (IST) and no next step only count open leads", () => {
    expect(buildFollowUpHealth(leads, NOW)).toEqual({ overdue: 1, dueToday: 1, noNextStep: 1 });
  });

  test("rep activity counts work per owner plus open book", () => {
    const rows = buildRepActivity(
      ["rep-a", "rep-b"],
      leads,
      [
        { kind: "call", lead_id: "over", owner_id: "rep-a", at: "2026-12-02T10:00:00Z" },
        { kind: "note", lead_id: "over", owner_id: "rep-a", at: "2026-12-02T10:00:00Z" },
        { kind: "follow_up", lead_id: "none", owner_id: "rep-b", at: "2026-12-02T10:00:00Z" },
      ],
      NOW,
    );
    expect(rows[0]).toMatchObject({ calls: 1, notes: 1, meetings: 0, leadsOwned: 4, overdue: 1 });
    expect(rows[1]).toMatchObject({ followUpsDone: 1, leadsOwned: 0 });
  });

  test("lost reasons only for leads lost in the period and still lost", () => {
    const lost = [
      lead("x", { stage: "lost", lost_reason: "price" }),
      lead("y", { stage: "lost", lost_reason: "price" }),
      lead("z", { stage: "lost" }),
      lead("reopened", { stage: "contacted", lost_reason: "price" }),
    ];
    const history = ["x", "y", "z", "reopened"].map((id) => change(id, "lost", "2026-12-02T10:00:00Z"));
    expect(buildLostReasons(lost, history, DEC)).toEqual([
      { reason: "price", count: 2 },
      { reason: "unspecified", count: 1 },
    ]);
  });
});

describe("filters", () => {
  test("owner and source filters scope leads and activities", () => {
    const data = {
      leads: [lead("a"), lead("b", { owner_id: "rep-b", source: "referral" })],
      history: [],
      activities: [
        { kind: "call", lead_id: "a", owner_id: "rep-a", at: "2026-12-02T10:00:00Z" },
        { kind: "call", lead_id: "b", owner_id: "rep-b", at: "2026-12-02T10:00:00Z" },
      ],
    };
    const metrics = buildSalesMetrics(data, { ownerIds: ["rep-b"], sources: [] }, DEC, ["rep-b"], NOW);
    expect(metrics.kpis.newLeads).toBe(1);
    expect(metrics.reps[0].calls).toBe(1);
    const bySource = buildSalesMetrics(data, { ownerIds: [], sources: ["meta_ads"] }, DEC, ["rep-a", "rep-b"], NOW);
    expect(bySource.reps.map((rep) => rep.calls)).toEqual([1, 0]);
  });
});
