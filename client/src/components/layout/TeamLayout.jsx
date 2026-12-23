import { Navigate, useLocation } from "react-router";

import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { GrowthPortalProvider } from "@/providers/GrowthPortalProvider";
import { GrowthSelectedOrganicAccountProvider } from "@/providers/GrowthSelectedOrganicAccountProvider";
import { GrowthSelectedAdAccountProvider } from "@/providers/GrowthSelectedAdAccountProvider";
import { teamGrowthBasePath } from "@/constants/growth/shared/navigation";
import { QuickAdd } from "@/components/tasks/QuickAdd";
import { TaskShortcutsSheet } from "@/components/tasks/TaskShortcutsSheet";
import { TaskSearch } from "@/components/tasks/TaskSearch";
import { TeamHeaderActions } from "@/components/layout/TeamHeaderActions";
import { useOverdueFollowUpsCount } from "@/hooks/crm/useOverdueFollowUpsCount";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { getTeamSidebar } from "@/utils/layout/teamSidebar";
import { isPathAllowedForSalesRole, isSalesRole } from "@/utils/shared/salesRoleAccess";

// The sidebar and header of the team portal. Sales roles only get the CRM, so another page sends them to Today
function TeamSidebarLayout() {
  const { can, role } = usePermissions();
  const overdue = useOverdueFollowUpsCount();
  const location = useLocation();

  if (isSalesRole(role) && !isPathAllowedForSalesRole(location.pathname)) {
    return <Navigate to={TODAY_PATH} replace />;
  }

  return (
    <SidebarLayout
      sidebarConfig={getTeamSidebar({ can, role, overdue })}
      accountPath="/team-portal/account"
      settingsPath="/team-portal/settings"
      headerActions={
        <>
          {isSalesRole(role) ? null : <QuickAdd />}
          {isSalesRole(role) ? null : <TaskSearch />}
          {isSalesRole(role) ? null : <TaskShortcutsSheet />}
          <TeamHeaderActions />
        </>
      }
      mobileNavDescription="Team portal navigation links and quick actions"
    />
  );
}

// The frame around every page of the team portal, with the Growth accounts that are chosen
export function TeamLayout() {
  return (
    <GrowthPortalProvider
      basePath={teamGrowthBasePath}
      canManageAccounts={true}
    >
      <GrowthSelectedOrganicAccountProvider>
        <GrowthSelectedAdAccountProvider>
          <TeamSidebarLayout />
        </GrowthSelectedAdAccountProvider>
      </GrowthSelectedOrganicAccountProvider>
    </GrowthPortalProvider>
  );
}
