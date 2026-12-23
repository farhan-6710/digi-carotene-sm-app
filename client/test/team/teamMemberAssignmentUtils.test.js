import { expect, test } from "vitest";

import { toPlanRows, toProjectRows } from "@/utils/team/teamMemberAssignmentUtils";

const seat = { id: "s1", project_id: "p1", project_kind: "dev", started_at: "2026-12-03T06:00:00Z", ended_at: null };

test("only a seat that is still open can be ended, not a project they manage", () => {
  const rows = toProjectRows({
    managedProjects: [{ id: "p2", project_kind: "sm", project_name: "Bloom social" }],
    assignments: [seat, { ...seat, id: "s2", ended_at: "2026-12-20T06:00:00Z" }],
  });
  expect(rows.map((row) => row.canEnd)).toEqual([false, true, false]);
});

test("a row opens the page of its project, and its key names the seat that ends", () => {
  const [row] = toProjectRows({ managedProjects: [], assignments: [seat] });
  expect(row).toMatchObject({ key: "dev:s1", to: "/team-portal/projects/development/p1" });
});

test("someone who manages and shoots the same plan has two rows with their own key", () => {
  const plan = { id: "p1", plan_name: "January shoot" };
  const roleAssignedPlans = [{ ...plan, role: "manager" }, { ...plan, role: "shoot_incharge" }];
  const rows = toPlanRows({ roleAssignedPlans, planAssignments: [] });
  expect(rows.map((row) => row.key)).toEqual(["manager-p1", "shoot_incharge-p1"]);
});
