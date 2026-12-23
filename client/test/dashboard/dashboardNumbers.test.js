import { describe, expect, test } from "vitest";

import { buildDashboardNumbers } from "@/utils/dashboard/dashboardNumbers";

const NOW = new Date(2026, 11, 23, 14, 0);
const ME = [{ team_member_id: "me" }];
const LISTS = {
  teamMembers: [{ created_at: "2026-12-02T08:00:00Z" }, { created_at: "2026-11-02T08:00:00Z" }, { created_at: "2026-10-02T08:00:00Z" }],
  clients: [{ is_active: true, created_at: "2026-11-02T08:00:00Z" }, { is_active: false, created_at: "2026-12-02T08:00:00Z" }],
  leadCounts: { new_this_month: 12, new_last_month: 10, overdue: 7, newly_overdue: 3 },
  tasks: [
    { status: "todo", eta_date: "2026-12-23", assignees: ME },
    { status: "todo", eta_date: "2026-12-30", assignees: ME },
    { status: "in_review", eta_date: "2026-12-23", reviewer_id: "me", assignees: [] },
  ],
  plans: [{ shoot_date: "2026-12-22" }, { shoot_date: "2026-12-23" }, { shoot_date: "2026-12-30" }, { shoot_date: "2026-12-31" }],
};
const valuesOf = (lists) => {
  const { people, leads, openTasks, dueToday, toReview, shoots } = buildDashboardNumbers(lists, "me", NOW);
  return [...people, ...leads, openTasks, dueToday, toReview, shoots].map((card) => card.value);
};

describe("the number cards of the Dashboard", () => {
  test("count people, leads, the own tasks and the shoots of the next 7 days", () => {
    expect(valuesOf(LISTS)).toEqual(["3", "1", "12", "7", "2", "1", "1", "2"]);
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    expect(valuesOf({ teamMembers: [], clients: [], tasks: [], plans: [] })).toEqual(["0", "0", "—", "—", "0", "0", "0", "0"]);
    expect(valuesOf({}).every((value) => value === "—")).toBe(true);
  });

  test("say what is new this month, and not when only an inactive client is new", () => {
    const [team, clients] = buildDashboardNumbers(LISTS, "me", NOW).people;
    expect(team).toMatchObject({ change: { text: "1 new", isGood: true }, description: "this month" });
    expect(clients.change).toBeUndefined();
  });

  test("compare new leads with the same days of last month: more is good, fewer is bad, nothing before has no percent", () => {
    const newLeads = (new_this_month, new_last_month) =>
      buildDashboardNumbers({ leadCounts: { ...LISTS.leadCounts, new_this_month, new_last_month } }, "me", NOW).leads[0];
    expect(newLeads(12, 10)).toMatchObject({ change: { text: "20%", isGood: true, direction: "up" }, description: "from 10 by Nov 23" });
    expect(newLeads(5, 10).change).toEqual({ text: "50%", isGood: false, direction: "down" });
    expect(newLeads(10, 10).change).toBeUndefined();
    expect(newLeads(4, 0)).toMatchObject({ description: "0 by Nov 23" });
    expect(newLeads(4, 0).change).toBeUndefined();
  });

  test("late work is red, nothing late is green", () => {
    const late = (overdue, newly_overdue) =>
      buildDashboardNumbers({ leadCounts: { ...LISTS.leadCounts, overdue, newly_overdue } }, "me", NOW).leads[1];
    expect(late(7, 3).change).toEqual({ text: "3 new", isGood: false });
    expect(late(7, 0).change).toBeUndefined();
    expect(late(0, 0).change).toEqual({ text: "None late", isGood: true });

    const tasks = [{ status: "todo", eta_date: "2026-12-22", assignees: ME }];
    expect(buildDashboardNumbers({ tasks }, "me", NOW).openTasks.change).toEqual({ text: "1 late", isGood: false });
  });
});
