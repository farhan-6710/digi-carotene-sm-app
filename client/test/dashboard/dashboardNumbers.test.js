import { describe, expect, test } from "vitest";

import { buildDashboardNumbers, chooseNumberCards } from "@/utils/dashboard/dashboardNumbers";
import { getPeriodRange } from "@/utils/shared/periods";

const NOW = new Date(2026, 11, 23, 14, 0);
const THIS_MONTH = { mode: "period", period: "this_month" };
const numbersOf = (lists, period = THIS_MONTH) =>
  buildDashboardNumbers(lists, "me", { period, range: getPeriodRange(period, NOW) }, NOW);
const ME = [{ team_member_id: "me" }];
const LISTS = {
  teamMembers: [{ created_at: "2026-12-02T08:00:00Z" }, { created_at: "2026-11-02T08:00:00Z" }, { created_at: "2026-10-02T08:00:00Z" }],
  clients: [{ is_active: true, created_at: "2026-11-02T08:00:00Z" }, { is_active: false, created_at: "2026-12-02T08:00:00Z" }],
  leadCounts: { new_leads: 12, new_leads_before: 10, overdue: 7, newly_overdue: 3 },
  tasks: [
    { status: "todo", eta_date: "2026-12-23", assignees: ME },
    { status: "todo", eta_date: "2026-12-30", assignees: ME },
    { status: "in_review", eta_date: "2026-12-23", reviewer_id: "me", assignees: [] },
  ],
  plans: [{ shoot_date: "2026-12-22" }, { shoot_date: "2026-12-23" }, { shoot_date: "2026-12-30" }, { shoot_date: "2026-12-31" }],
};
const valuesOf = (lists) => Object.values(numbersOf(lists)).map((card) => card.value);
const cardsFor = (...permissions) => chooseNumberCards((permission) => permissions.includes(permission));

describe("the number cards of the Dashboard", () => {
  test("are the first four whose pages the role opens", () => {
    expect(chooseNumberCards(() => true)).toEqual(["teamMembers", "clients", "newLeads", "lateFollowUps"]);
    expect(cardsFor("tasks.read", "productionPlans.read", "shoots.read")).toEqual(["openTasks", "dueToday", "toReview", "shoots"]);
    expect(cardsFor("shoots.read")).toEqual([]);
  });

  test("are none for someone without a role", () => {
    expect(chooseNumberCards(() => false)).toEqual([]);
  });

  test("count people, leads, the own tasks and the shoots of the next 7 days", () => {
    expect(valuesOf(LISTS)).toEqual(["3", "1", "12", "7", "2", "1", "1", "2"]);
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    expect(valuesOf({ teamMembers: [], clients: [], tasks: [], plans: [] })).toEqual(["0", "0", "—", "—", "0", "0", "0", "0"]);
    expect(valuesOf({}).every((value) => value === "—")).toBe(true);
  });

  test("open the page that shows the same leads: new leads the list, late follow-ups the follow-ups of everyone", () => {
    const { newLeads, lateFollowUps } = numbersOf(LISTS);
    expect([newLeads.href, lateFollowUps.href]).toEqual(["/team-portal/leads", "/team-portal/follow-ups"]);
  });

  test("say what is new this month, and not when only an inactive client is new", () => {
    const { teamMembers: team, clients } = numbersOf(LISTS);
    expect(team).toMatchObject({ change: { text: "1 new", isGood: true }, description: "this month" });
    expect(clients.change).toBeUndefined();
  });

  test("say for which time the number is: leads follow the period, people and late work are as of now", () => {
    const notes = (period) => [numbersOf(LISTS, period).newLeads.note, numbersOf(LISTS, period).teamMembers.note];
    expect(notes(THIS_MONTH)).toEqual(["This month", "Now"]);
    expect(notes({ mode: "range", from: new Date(2026, 11, 1), to: new Date(2026, 11, 7) })).toEqual(["Dec 1 – Dec 7", "Now"]);
  });

  test("say what is new in another period, and what the number means for All", () => {
    expect(numbersOf(LISTS, { mode: "period", period: "last_month" }).teamMembers.description).toBe("last month");
    expect(numbersOf(LISTS, { mode: "month", year: 2026, month: 9 }).teamMembers.description).toBe("None new in September 2026");
    const all = numbersOf(LISTS, { mode: "all" });
    expect(all.teamMembers.description).toBe("On the team now");
    expect([all.newLeads.change, all.lateFollowUps.change]).toEqual([undefined, undefined]);
  });

  test("compare new leads with the same days of last month: more is good, fewer is bad, nothing before has no percent", () => {
    const newLeads = (new_leads, new_leads_before) =>
      numbersOf({ leadCounts: { ...LISTS.leadCounts, new_leads, new_leads_before } }).newLeads;
    expect(newLeads(12, 10)).toMatchObject({ change: { text: "20%", isGood: true, direction: "up" }, description: "from 10 (Nov 1 – Nov 23)" });
    expect(newLeads(5, 10).change).toEqual({ text: "50%", isGood: false, direction: "down" });
    expect(newLeads(10, 10).change).toBeUndefined();
    expect(newLeads(4, 0)).toMatchObject({ description: "0 (Nov 1 – Nov 23)" });
    expect(newLeads(4, 0).change).toBeUndefined();
  });

  test("late work is red, nothing late is green", () => {
    const late = (overdue, newly_overdue) =>
      numbersOf({ leadCounts: { ...LISTS.leadCounts, overdue, newly_overdue } }).lateFollowUps;
    expect(late(7, 3).change).toEqual({ text: "3 new", isGood: false });
    expect(late(7, 0).change).toBeUndefined();
    expect(late(0, 0).change).toEqual({ text: "None late", isGood: true });

    const tasks = [{ status: "todo", eta_date: "2026-12-22", assignees: ME }];
    expect(numbersOf({ tasks }).openTasks.change).toEqual({ text: "1 late", isGood: false });
  });
});
