import { describe, expect, test } from "vitest";

import { buildDashboardNumbers } from "@/utils/dashboard/dashboardNumbers";

const LISTS = {
  teamMembers: [{}, {}, {}],
  clients: [{ is_active: true }, { is_active: false }],
  leadCounts: { new_today: 0, overdue: 7 },
};
const valuesOf = (lists) => {
  const { people, leads } = buildDashboardNumbers(lists);
  return [...people, ...leads].map((card) => card.value);
};

describe("the number cards of the Dashboard", () => {
  test("count all members, active clients and the leads", () => {
    expect(valuesOf(LISTS)).toEqual(["3", "1", "0", "7"]);
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    expect(valuesOf({ teamMembers: [], clients: [] })).toEqual(["0", "0", "—", "—"]);
  });
});
