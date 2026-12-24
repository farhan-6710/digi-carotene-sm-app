import { matchRoutes } from "react-router";
import { describe, expect, test } from "vitest";

import { clientRoutes } from "@/app/routes/clientRoutes";
import { teamRoutes } from "@/app/routes/teamRoutes";
import { OLD_ADDRESSES } from "@/constants/routes/oldAddresses";
import { findNewAddress } from "@/utils/layout/oldAddresses";
import { isPathAllowedForSalesRole } from "@/utils/shared/salesRoleAccess";

const open = (address) => {
  const { pathname, search, hash } = new URL(address, "https://app.test");
  return findNewAddress({ pathname, search, hash });
};
const routes = [teamRoutes, clientRoutes].flat();
const hasPage = (address) => matchRoutes(routes, address.split(/[?#]/)[0]) !== null;

describe("an old address", () => {
  test("keeps its id, its filters and its #part", () => {
    expect(open("/team-portal/tasks-management/abc/subtasks/d?tab=files#c1")).toBe("/team-portal/tasks/abc/subtasks/d?tab=files#c1");
    expect(open("/team-portal/crm/leads/l1?from=x")).toBe("/team-portal/leads/l1?from=x");
    expect(open("/team-portal/posts-management/add-post?date=2026-12-24")).toBe("/team-portal/posts/add?date=2026-12-24");
    expect(open("/client-portal/dev-projects/d1")).toBe("/client-portal/projects/development/d1");
  });

  test("opens the same post, campaign or ad as before", () => {
    const old = "/team-portal/growth-and-analytics";
    expect(open(`${old}/content-performance/posts/7?account=a`)).toBe("/team-portal/social-media/posts/7?account=a");
    expect(open(`${old}/campaigns/1/adsets/2/ads/3/learning`)).toBe("/team-portal/ads/1/adsets/2/ads/3/learning");
    expect(open(`${old}/campaigns/1/alerts`)).toBe("/team-portal/ads/1");
    expect(open("/client-portal/growth-and-analytics/campaigns/1")).toBe("/client-portal/results/ads/1");
  });

  test("of the first page leads straight to the Dashboard", () => {
    expect(open("/team-portal/today")).toBe("/team-portal/dashboard");
    expect(open("/team-portal/home")).toBe("/team-portal/dashboard");
    expect(open("/team-portal/crm/today")).toBe("/team-portal/follow-ups");
  });

  test("with a ?tab= opens the page of that tab", () => {
    expect(open("/team-portal/analytics")).toBe("/team-portal/analytics-reports/posts");
    expect(open("/team-portal/analytics?tab=sales&month=2")).toBe("/team-portal/analytics-reports/sales?month=2");
    expect(open("/team-portal/analytics-reports")).toBe("/team-portal/analytics-reports/posts");
    expect(open("/team-portal/reports/clients?from=2026-12-01")).toBe("/team-portal/analytics-reports/clients?from=2026-12-01");
    expect(open("/team-portal/settings?tab=audit")).toBe("/team-portal/settings/audit-log");
    expect(open("/team-portal/settings")).toBe("/team-portal/settings/general");
    expect(open("/team-portal/reports")).toBe("/team-portal/analytics-reports/clients");
  });

  test.each(OLD_ADDRESSES)("%s leads to a page that exists", (oldPath) => {
    expect(hasPage(open(oldPath)), open(oldPath)).toBe(true);
  });

  test("is only one that existed", () => {
    expect(open("/team-portal/dashboard")).toBeNull();
    expect(open("/team-portal/tasks-managementx")).toBeNull();
  });
});

test("sales roles reach the same pages through old addresses as before, and no others", () => {
  const isAllowed = (address) => isPathAllowedForSalesRole(open(address).split("?")[0]);
  for (const address of ["/crm/today", "/crm/leads/1", "/crm/board", "/crm/overview", "/reports/sales", "/crm/settings", "/tasks-management", "/profile", "/post-approvals", "/settings"]) {
    expect(isAllowed(`/team-portal${address}`), address).toBe(true);
  }
  for (const address of ["/home", "/today", "/posts-management", "/analytics", "/reports", "/reports/clients", "/clients-management", "/growth-and-analytics", "/projects-management"]) {
    expect(isAllowed(`/team-portal${address}`), address).toBe(false);
  }
});
