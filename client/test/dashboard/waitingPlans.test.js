import { describe, expect, test } from "vitest";

import { getWaitingPlanRows } from "@/utils/dashboard/waitingPlans";

const NOW = new Date(2026, 11, 23, 12);
const MANAGER = { memberId: "me", isApprover: true, canEditContents: true };
const plan = (id, shoot_date) => ({
  id, plan_name: id, client_name: "Lotus", shoot_date, shoot_incharge_id: "other", contents: [{ manager_approval: "pending" }],
});
const ids = (rows) => rows.map((row) => row.id);

describe("plans to approve", () => {
  test("a shoot is soon from today until two days ahead, not when it is over", () => {
    const plans = [plan("over", "2026-12-22"), plan("today", "2026-12-23")];
    const { soon, later } = getWaitingPlanRows(plans, MANAGER, NOW);
    expect([ids(soon), ids(later)]).toEqual([["today"], ["over"]]);

    const nextPlans = [plan("in-two-days", "2026-12-25"), plan("in-three-days", "2026-12-26")];
    const next = getWaitingPlanRows(nextPlans, MANAGER, NOW);
    expect([ids(next.soon), ids(next.later)]).toEqual([["in-two-days"], ["in-three-days"]]);
  });

  test("more than three are one row, soon when one of the shoots is soon, else later", () => {
    const farPlans = ["a", "b", "c"].map((id) => plan(id, "2027-01-10"));
    const withSoon = getWaitingPlanRows([...farPlans, plan("d", "2026-12-24")], MANAGER, NOW);
    expect([ids(withSoon.soon), ids(withSoon.later)]).toEqual([["plans-to-approve"], []]);

    const allFar = getWaitingPlanRows([...farPlans, plan("d", "2027-01-11")], MANAGER, NOW);
    expect([ids(allFar.soon), ids(allFar.later)]).toEqual([[], ["plans-to-approve"]]);
  });
});
