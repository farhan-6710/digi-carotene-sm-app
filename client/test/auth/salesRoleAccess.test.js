import { matchRoutes } from "react-router";
import { expect, test } from "vitest";

import { teamRoutes } from "@/app/routes/team-routes/teamRoutes";
import { SALES_ROLE_ALLOWED_PATHS } from "@/constants/shared/salesRoleAccess";
import { isPathAllowedForSalesRole } from "@/utils/shared/salesRoleAccess";

test("sales roles may open the CRM and the pages that everyone needs, and no others", () => {
  for (const page of ["follow-ups", "leads/1", "leads/board", "meetings", "analytics-reports/sales", "tasks/1", "settings/crm", "account"]) {
    expect(isPathAllowedForSalesRole(`/team-portal/${page}`), page).toBe(true);
  }
  for (const page of ["dashboard", "leadsx", "posts", "clients", "projects", "analytics-reports/clients", "social-media", "ads", "team"]) {
    expect(isPathAllowedForSalesRole(`/team-portal/${page}`), page).toBe(false);
  }
});

test.each(SALES_ROLE_ALLOWED_PATHS)("%s is a page that exists", (path) => {
  expect(matchRoutes([teamRoutes], path)).not.toBeNull();
});
