import { describe, expect, test } from "vitest";

import { SALES_PHONE_BAR, TEAM_PHONE_BAR } from "@/constants/layout/teamSidebar";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { isLinkOpen } from "@/utils/layout/openLink";
import { getTeamSearchPages, getTeamSidebar } from "@/utils/layout/teamSidebar";
import { can, canCrm } from "@/utils/shared/rbac";

const permissionsOf = (role) => ({
  role,
  can: (permission) => can(role, permission),
  canCrm: (permission) => canCrm(role, permission),
});
const linksOf = (role) => getTeamSidebar(permissionsOf(role), 3).flatMap((group) => group.links);
const labelsOf = (role) => linksOf(role).map((link) => link.label);
const pagesOf = (role) => getTeamSearchPages(permissionsOf(role)).map((page) => page.to);

const DELIVERY = ["Dashboard", "Tasks", "Posts", "Production plans", "Shoots", "Projects", "Social media", "Ads", "Analytics & Reports", "Settings"];
const SALES = ["Tasks", "Follow-ups", "Leads", "Meetings", "Analytics & Reports", "Settings"];

describe("the sidebar", () => {
  test("an admin sees 15 links under six headings", () => {
    expect(labelsOf("admin")).toEqual([
      "Dashboard", "Tasks", "Posts", "Production plans", "Shoots", "Clients", "Projects", "Follow-ups", "Leads", "Meetings",
      "Social media", "Ads", "Analytics & Reports", "Team", "Settings",
    ]);
    const headings = getTeamSidebar(permissionsOf("admin"), 0).map((group) => group.heading);
    expect(headings).toEqual(["", "Content", "Clients", "Sales", "Results", "Agency"]);
  });

  test.each(["editor", "sm_executive"])("%s sees the work, but no clients, sales or team", (role) => {
    expect(labelsOf(role)).toEqual(DELIVERY);
  });

  test.each(["sales_manager", "sales_executive"])("%s sees tasks, sales and the sales report", (role) => {
    expect(labelsOf(role)).toEqual(SALES);
    expect(linksOf(role).find((link) => link.label === "Analytics & Reports").to).toBe("/team-portal/analytics-reports/sales");
  });

  test("the overdue follow-ups are counted on their link only", () => {
    const withNumber = linksOf("admin").filter((link) => link.badge);
    expect(withNumber.map((link) => [link.to, link.badge])).toEqual([[FOLLOW_UPS_PATH, 3]]);
  });

  test("every role finds the links of its phone bar in the sidebar", () => {
    for (const role of ["admin", "manager", "sm_executive", "editor"]) {
      expect(linksOf(role).map((link) => link.to), role).toEqual(expect.arrayContaining(TEAM_PHONE_BAR));
    }
    for (const role of ["sales_manager", "sales_executive"]) {
      expect(linksOf(role).map((link) => link.to), role).toEqual(expect.arrayContaining(SALES_PHONE_BAR));
    }
  });
});

test("a link is open for all pages below it, and Analytics & Reports for each report", () => {
  const link = { to: "/team-portal/analytics-reports/posts", area: "/team-portal/analytics-reports" };
  expect(isLinkOpen(link, "/team-portal/analytics-reports/sales")).toBe(true);
  expect(isLinkOpen({ to: "/team-portal/leads" }, "/team-portal/leads/12")).toBe(true);
  expect(isLinkOpen({ to: "/team-portal/tasks" }, "/team-portal/tasksx")).toBe(false);
});

test("the search finds only pages that the role may open", () => {
  expect(pagesOf("admin")).toContain("/team-portal/settings/audit-log");
  expect(pagesOf("editor")).not.toContain("/team-portal/leads/board");
  expect(pagesOf("sales_executive")).not.toContain("/team-portal/projects/commitments");
  expect(pagesOf("sales_executive")).toContain("/team-portal/tasks/to-dos");
  expect(new Set(pagesOf("sales_executive")).size).toBe(pagesOf("sales_executive").length);
});
