import { useEffect } from "react";
import { Navigate, useLocation } from "react-router";

import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { QuickAdd } from "@/components/tasks/QuickAdd";
import { TaskShortcutsDialog } from "@/components/tasks/TaskShortcutsDialog";
import { TEAM_GROWTH_PORTAL } from "@/constants/growth/shared/growthPortals";
import { SALES_PHONE_BAR, TEAM_PHONE_BAR } from "@/constants/layout/teamSidebar";
import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { DASHBOARD_PATH } from "@/constants/routes/authRoutes";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { useOverdueFollowUpsCount } from "@/hooks/crm/useOverdueFollowUpsCount";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { listenForChanges } from "@/lib/socket";
import { GrowthSelectedAdAccountProvider } from "@/providers/GrowthSelectedAdAccountProvider";
import { GrowthSelectedOrganicAccountProvider } from "@/providers/GrowthSelectedOrganicAccountProvider";
import { GrowthPortalContext } from "@/providers/growthPortalContext";
import { getTeamSearchPages, getTeamSidebar } from "@/utils/layout/teamSidebar";
import { isPathAllowedForSalesRole, isSalesRole } from "@/utils/shared/salesRoleAccess";

// The frame around every page of the team portal, with the social media and ad accounts that are chosen.
// Sales roles only get their own pages, so another page sends them to Follow-ups
export function TeamLayout() {
  const permissions = usePermissions();
  const overdue = useOverdueFollowUpsCount();
  const { pathname } = useLocation();
  const isSales = isSalesRole(permissions.role);

  // Keep tasks and notifications up to date on every page
  useEffect(listenForChanges, []);

  if (isSales && !isPathAllowedForSalesRole(pathname)) return <Navigate to={FOLLOW_UPS_PATH} replace />;

  return (
    <GrowthPortalContext.Provider value={TEAM_GROWTH_PORTAL}>
      <GrowthSelectedOrganicAccountProvider>
        <GrowthSelectedAdAccountProvider>
          <SidebarLayout
            homePath={isSales ? FOLLOW_UPS_PATH : DASHBOARD_PATH}
            portalName="Team portal"
            sidebar={getTeamSidebar(permissions, overdue)}
            phoneBar={isSales ? SALES_PHONE_BAR : TEAM_PHONE_BAR}
            newMenu
            header={{
              search: { pages: getTeamSearchPages(permissions), findsRecords: true },
              accountPath: ACCOUNT_PATH,
              settingsPath: GENERAL_SETTINGS_PATH,
              hasNotifications: true,
            }}
          />
          <QuickAdd />
          <TaskShortcutsDialog />
        </GrowthSelectedAdAccountProvider>
      </GrowthSelectedOrganicAccountProvider>
    </GrowthPortalContext.Provider>
  );
}
