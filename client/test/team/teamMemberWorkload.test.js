import { expect, test } from "vitest";

import { buildWorkloadNumbers, getMemberNextStep, getOpenTasks } from "@/utils/team/teamMemberWorkload";

const now = new Date("2026-12-23T06:30:00Z");
const member = { id: "m1", on_leave: false, role: { id: "r1", name: "Designer" } };
const assignees = [{ team_member_id: "m1" }];
const late = { id: "late", status: "todo", priority: "high", eta_date: "2026-12-20", eta_time: "7:00 PM", assignees };
const later = { ...late, id: "later", eta_date: "2026-12-30" };
const undated = { ...late, id: "undated", eta_date: null, eta_time: null };
const done = { ...late, id: "done", status: "done" };
const review = { ...later, id: "review", status: "in_review", reviewer_id: "m1", assignees: [] };
const work = { member, projectCount: 2, planCount: 0 };
const numbersOf = (values) =>
  Object.fromEntries(
    buildWorkloadNumbers({ memberId: "m1", projectCount: 2, managedCount: 1, planCount: 0, ...values }, now).map(
      (number) => [number.label, number],
    ),
  );

test("open tasks stand by due date, without the done ones, and those without a date last", () => {
  expect(getOpenTasks([undated, later, done, late]).map((task) => task.id)).toEqual(["late", "later", "undated"]);
});

test("late tasks are red and open the late tasks of this member", () => {
  const numbers = numbersOf({ tasks: [late, later] });
  expect(numbers["Open tasks"].value).toBe(2);
  expect(numbers["Late tasks"]).toMatchObject({ value: 1, isBad: true, href: "/team-portal/tasks?show=late&as=m1" });
});

test("a member without any work has no numbers", () => {
  expect(numbersOf({ projectCount: 0, managedCount: 0, tasks: [done] })).toEqual({});
});

test("tasks that did not load are a dash, never 0, and give no next step", () => {
  const numbers = numbersOf({ tasks: undefined });
  expect([numbers["Open tasks"].value, numbers["Late tasks"].value]).toEqual(["—", "—"]);
  expect(getMemberNextStep({ ...work, tasks: undefined }, now)).toBeNull();
});

test("late tasks come before reviews, and nothing is asked when all is on time", () => {
  expect(getMemberNextStep({ ...work, tasks: [late, review] }, now).text).toBe("1 task is late.");
  expect(getMemberNextStep({ ...work, tasks: [review] }, now).text).toBe("1 task waits for their review.");
  expect(getMemberNextStep({ ...work, tasks: [later] }, now)).toBeNull();
});

test("someone on leave with open tasks needs somebody to take over", () => {
  const step = getMemberNextStep({ ...work, member: { ...member, on_leave: true }, tasks: [late, later] }, now);
  expect(step.text).toBe("On leave with 2 open tasks. Who takes over?");
});

test("someone without work gets projects, and that step opens the sheet", () => {
  const step = getMemberNextStep({ member, projectCount: 0, planCount: 0, tasks: [] }, now);
  expect(step.action).toBe("Assign projects");
  expect(step.to).toBeUndefined();
});

test("without a role the first step is to give one, also when the tasks did not load", () => {
  const step = getMemberNextStep({ ...work, member: { ...member, role: null }, tasks: undefined }, now);
  expect(step).toEqual({ text: "They have no role, so they can open almost nothing.", action: "Give a role" });
});
