import { expect, test } from "vitest";

import { countUnread, filterByTab, groupByDay } from "@/utils/notifications/notificationList";
import { getClientTargetPath, getSentText, getTargetName, getTargetPath, getTargetPermission } from "@/utils/notifications/notificationTarget";

const NOW = new Date(2026, 11, 24, 10, 0);
const at = (id, type, day, hour, read_at = null) => ({ id, type, read_at, created_at: new Date(2026, 11, day, hour).toISOString() });
const ROWS = [at("a", "mention", 24, 9), at("b", "task_assigned", 23, 23), at("c", "lead_assigned", 20, 9, "2026-12-20T10:00:00Z")];
const idsOf = (rows) => rows.map((row) => row.id);

test("notifications stand under Today, Yesterday and Earlier, by the calendar day", () => {
  expect(groupByDay(ROWS, NOW).map(({ label, rows }) => [label, idsOf(rows)])).toEqual([
    ["Today", ["a"]], ["Yesterday", ["b"]], ["Earlier", ["c"]],
  ]);
  expect(groupByDay([ROWS[2]], NOW).map((group) => group.label)).toEqual(["Earlier"]);
});

test("each tab shows its own kinds, and All shows every one", () => {
  expect(idsOf(filterByTab(ROWS, "all"))).toEqual(["a", "b", "c"]);
  expect(idsOf(filterByTab(ROWS, "mentions"))).toEqual(["a"]);
  expect(countUnread(ROWS)).toBe(2);
});

test("many leads at once are one notification with their number", () => {
  expect(getTargetName({ target: { type: "leads" }, count: 12 })).toBe("12 leads");
  expect(getTargetName({ target: { type: "task", key: "DC-12", label: "Reel" }, count: 1 })).toBe("Reel");
});

test("a shoot is named after its client, day and time", () => {
  const target = { type: "shoot", label: "Acme", shoot_date: `${new Date().getFullYear()}-12-28`, start_time: "10:00" };
  expect(getTargetName({ target, count: 1 })).toMatch(/^Acme, \w{3}, Dec 28, 10:00 AM$/);
});

test("a client reads how many contents wait, and a shoot without their own name", () => {
  const plan = { type: "plan", id: "p1", label: "July" };
  expect(getTargetName({ type: "approval_needed", target: plan, count: 1 }, true)).toBe("1 content in July");
  expect(getTargetName({ type: "approval_needed", target: plan, count: 3 }, true)).toBe("3 contents in July");
  const shoot = { type: "shoot", label: "Acme", shoot_date: `${new Date().getFullYear()}-12-28`, start_time: "10:00" };
  expect(getTargetName({ type: "shoot_moved", target: shoot, count: 1 }, true)).toMatch(/^\w{3}, Dec 28, 10:00 AM$/);
});

test("for a client it opens the page in the client portal", () => {
  const pathsOf = (types) => types.map((type) => getClientTargetPath({ target: { type, id: "x1", key: "DC-12" } }));
  expect(pathsOf(["plan", "shoot", "task"])).toEqual(["/client-portal/plans/x1", "/client-portal/shoots", "/client-portal/tasks/x1"]);
});

test("a notification opens its task, at the comments for a mention or reply, its lead or plan, or the list of shoots or leads", () => {
  const task = { type: "task", id: "t1", key: "DC-12" };
  expect(getTargetPath({ type: "task_blocked", target: task })).toBe("/team-portal/tasks/DC-12");
  expect(getTargetPath({ type: "mention", target: task })).toBe("/team-portal/tasks/DC-12#comments");
  expect(getTargetPath({ type: "reply", target: task })).toBe("/team-portal/tasks/DC-12#comments");
  expect(getTargetPath({ type: "lead_assigned", target: { type: "lead", id: "l1" } })).toBe("/team-portal/leads/l1");
  expect(getTargetPath({ type: "lead_assigned", target: { type: "leads" } })).toBe("/team-portal/leads");
  expect(getTargetPath({ type: "plan_approved", target: { type: "plan", id: "p1" } })).toBe("/team-portal/plans/p1");
  expect(getTargetPath({ type: "shoot_booked", target: { type: "shoot", id: "s1" } })).toBe("/team-portal/shoots");
});

test("the time is relative, and after a week the day", () => {
  expect(getSentText(new Date(2026, 11, 24, 9, 55).toISOString(), NOW)).toBe("5 minutes ago");
  expect(getSentText(new Date(2026, 11, 10).toISOString(), NOW)).toBe("Dec 10");
});

test("a notification needs the permission of the page it opens", () => {
  const permissionsOf = (types) => types.map((type) => getTargetPermission({ target: { type } }));
  expect(permissionsOf(["task", "plan", "shoot", "lead", "leads"])).toEqual([
    "tasks.read", "productionPlans.read", "shoots.read", "leads.read", "leads.read",
  ]);
});
