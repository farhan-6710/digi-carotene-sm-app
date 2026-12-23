import { expect, test } from "vitest";

import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { PRODUCTION_PLANNER_PATH } from "@/constants/routes/productionPlansRoutes";
import { SHOOT_BOOKINGS_PATH } from "@/constants/shoot-bookings/shootBookings";
import { getTeamSidebar } from "@/utils/layout/teamSidebar";
import { can } from "@/utils/shared/rbac";

const sidebarFor = (role, permissions) =>
  getTeamSidebar({ role, can: (permission) => permissions.includes(permission), overdue: 3 });
const labels = (sidebar) => sidebar.nav.map((item) => item.label);

test("a link that the role may not open is left out", () => {
  const sidebar = sidebarFor("editor", ["projects.read", "tasks.read"]);
  expect(labels(sidebar)).toContain("Tasks");
  expect(labels(sidebar)).not.toContain("Posts");
  expect(labels(sidebar)).not.toContain("Clients");
  expect(sidebar.quickAction).toBeUndefined();
});

test("a list without any link left is not shown", () => {
  expect(labels(sidebarFor("editor", []))).not.toContain("Projects");
});

test("the overdue follow-ups are counted on the CRM and on Today", () => {
  const crm = sidebarFor("admin", ["crm.read"]).nav.find((item) => item.to === TODAY_PATH);
  expect(crm.badge).toBe(3);
  expect(crm.children.filter((child) => child.badge === 3).map((child) => child.to)).toEqual([TODAY_PATH]);
});

test.each(["editor", "sm_executive"])("%s finds tasks, plans and shoots, but no team and no clients", (role) => {
  const { nav } = getTeamSidebar({ role, can: (permission) => can(role, permission), overdue: 0 });
  const links = nav.flatMap((item) => [item.to, ...(item.children ?? []).map((child) => child.to)]);
  expect(links).toEqual(expect.arrayContaining([PRODUCTION_PLANNER_PATH, SHOOT_BOOKINGS_PATH]));
  expect(nav.map((item) => item.label)).toContain("Tasks");
  expect(nav.map((item) => item.label)).not.toContain("Team");
  expect(nav.map((item) => item.label)).not.toContain("Clients");
});
