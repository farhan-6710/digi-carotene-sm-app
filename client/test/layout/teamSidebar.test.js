import { describe, expect, test } from "vitest";

import { CLIENT_SIDEBAR } from "@/constants/layout/clientSidebar";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { getBottomNavLinks, isLinkOpen } from "@/utils/layout/sidebarLinks";
import { getTeamSearchPages, getTeamSidebar } from "@/utils/layout/teamSidebar";
import { can } from "@/utils/shared/permissions";

import { ROLES } from "../auth/sampleRoles";

const permissionOf = (role) => ({ isAdmin: ROLES[role].is_admin, can: (permission) => can(ROLES[role], permission) });
const sidebarOf = (role) => getTeamSidebar(permissionOf(role), 3);
const linksOf = (role) => sidebarOf(role).flatMap((group) => group.links);
const labelsOf = (role) => linksOf(role).map((link) => link.label);
const bottomNavOf = (role) => getBottomNavLinks(sidebarOf(role), true).map((link) => link.to.replace("/team-portal/", ""));
const pagesOf = (role) => getTeamSearchPages(permissionOf(role)).map((page) => page.to.replace("/team-portal/", ""));

describe("the sidebar", () => {
  test("an admin sees 15 links under six headings", () => {
    expect(labelsOf("admin")).toEqual([
      "Dashboard", "Tasks", "Posts", "Production plans", "Shoots", "Clients", "Projects", "Follow-ups", "Leads", "Meetings",
      "Social media", "Ads", "Analytics & Reports", "Team", "Settings",
    ]);
    expect(sidebarOf("admin").map((group) => group.heading)).toEqual(["", "Content", "Clients", "Sales", "Results", "Agency"]);
  });

  test("a role sees only the screens that it opens", () => {
    expect(labelsOf("designer")).toEqual([
      "Dashboard", "Tasks", "Posts", "Production plans", "Shoots", "Projects", "Social media", "Ads", "Analytics & Reports", "Settings",
    ]);
    expect(labelsOf("sales")).toEqual(["Tasks", "Follow-ups", "Leads", "Meetings", "Analytics & Reports", "Settings"]);
  });

  test("only the owner of the app sees the organisations, not every admin", () => {
    const owner = { ...permissionOf("admin"), isAppOwner: true };
    const isThere = (links) => links.some((link) => link.label === "Organisations");
    expect(isThere(getTeamSidebar(owner, 0).flatMap((group) => group.links))).toBe(true);
    expect(isThere(getTeamSearchPages(owner))).toBe(true);
    expect(isThere(linksOf("admin"))).toBe(false);
    expect(isThere(getTeamSearchPages(permissionOf("admin")))).toBe(false);
  });

  test("without any screen only the settings are left", () => {
    for (const role of ["empty", "noRole", "createWithoutRead"]) expect(labelsOf(role), role).toEqual(["Settings"]);
  });

  test("Analytics & Reports opens the sales report for who may read leads, but no other report", () => {
    const reportOf = (role) => linksOf(role).find((link) => link.label === "Analytics & Reports").to;
    expect(reportOf("sales")).toBe("/team-portal/analytics-reports/sales");
    expect(reportOf("admin")).toBe("/team-portal/analytics-reports/posts");
  });

  test("the overdue follow-ups are counted on their link only", () => {
    const withNumber = linksOf("admin").filter((link) => link.badge);
    expect(withNumber.map((link) => [link.to, link.badge])).toEqual([[FOLLOW_UPS_PATH, 3]]);
  });
});

test("the bar at the bottom of a phone has the first links that the role opens, with Dashboard, Tasks and Posts first", () => {
  expect(bottomNavOf("admin")).toEqual(["dashboard", "tasks", "posts"]);
  expect(bottomNavOf("sales")).toEqual(["tasks", "follow-ups", "leads"]);
  expect(bottomNavOf("noRole")).toEqual(["settings/general"]);
});

test("in the client portal, without New, that bar has four links", () => {
  const paths = getBottomNavLinks(CLIENT_SIDEBAR, false).map((link) => link.to.replace("/client-portal/", ""));
  expect(paths).toEqual(["home", "posts", "plans", "shoots"]);
});

test("a link is open for all pages below it, and Analytics & Reports for each report", () => {
  const link = { to: "/team-portal/analytics-reports/posts", area: "/team-portal/analytics-reports" };
  expect(isLinkOpen(link, "/team-portal/analytics-reports/sales")).toBe(true);
  expect(isLinkOpen({ to: "/team-portal/leads" }, "/team-portal/leads/12")).toBe(true);
  expect(isLinkOpen({ to: "/team-portal/tasks" }, "/team-portal/tasksx")).toBe(false);
});

describe("the search", () => {
  test("finds only pages that the role may open", () => {
    expect(pagesOf("admin")).toEqual(expect.arrayContaining(["settings/audit-log", "settings/roles", "posts/add"]));
    expect(pagesOf("designer")).not.toContain("leads/board");
    expect(pagesOf("designer")).not.toContain("posts/add");
    expect(pagesOf("sales")).not.toContain("projects/commitments");
    expect(pagesOf("sales")).not.toContain("settings/roles");
    expect(pagesOf("noRole")).toEqual(["settings/general", "tasks/to-dos", "notifications", "account"]);
  });

  test("finds each page once", () => {
    for (const role of Object.keys(ROLES)) expect(new Set(pagesOf(role)).size, role).toBe(pagesOf(role).length);
  });
});
