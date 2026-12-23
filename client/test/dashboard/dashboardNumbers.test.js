import { describe, expect, test } from "vitest";

import { buildDashboardNumbers } from "@/utils/dashboard/dashboardNumbers";

const NOW = new Date(2026, 11, 23, 14, 0);
const ME = [{ team_member_id: "me" }];
const LISTS = {
  teamMembers: [{}, {}, {}],
  clients: [{ is_active: true }, { is_active: false }],
  leadCounts: { new_today: 0, overdue: 7 },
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
    expect(valuesOf(LISTS)).toEqual(["3", "1", "0", "7", "2", "1", "1", "2"]);
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    expect(valuesOf({ teamMembers: [], clients: [], tasks: [], plans: [] })).toEqual(["0", "0", "—", "—", "0", "0", "0", "0"]);
    expect(valuesOf({}).every((value) => value === "—")).toBe(true);
  });
});
