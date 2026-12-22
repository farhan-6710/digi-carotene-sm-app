import { Navigate, useLocation } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { GrowthPortalProvider } from "@/providers/GrowthPortalProvider";
import { GrowthSelectedAccountProvider } from "@/providers/GrowthSelectedAccountProvider";
import { GrowthSelectedAdAccountProvider } from "@/providers/GrowthSelectedAdAccountProvider";
import { teamGrowthBasePath } from "@/constants/growth/shared/navigation";
import { ChatPanelProvider } from "@/providers/ChatPanelProvider";
import { QuickAdd } from "@/components/tasks/QuickAdd";
import { TaskShortcutsSheet } from "@/components/tasks/TaskShortcutsSheet";
import { TaskSearch } from "@/components/tasks/TaskSearch";
import { TeamHeaderActions } from "@/components/layout/TeamHeaderActions";
import { TeamReviewerAccessProvider } from "@/providers/TeamReviewerAccessProvider";
import { useTeamSidebar } from "@/hooks/layout/useTeamSidebar";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { isPathAllowedForSalesRole, isSalesRole } from "@/utils/shared/salesRoleAccess";

function TeamSidebarLayout() {
  const sidebarConfig = useTeamSidebar();
  const { teamRole } = useAuth();
  const location = useLocation();

  if (isSalesRole(teamRole) && !isPathAllowedForSalesRole(location.pathname)) {
    return <Navigate to={TODAY_PATH} replace />;
  }

  return (
    <SidebarLayout
      sidebarConfig={sidebarConfig}
      accountPath="/team-portal/account"
      settingsPath="/team-portal/settings"
      headerActions={
        <>
          {isSalesRole(teamRole) ? null : <QuickAdd />}
          {isSalesRole(teamRole) ? null : <TaskSearch />}
          {isSalesRole(teamRole) ? null : <TaskShortcutsSheet />}
          <TeamHeaderActions />
        </>
      }
      mobileNavDescription="Team portal navigation links and quick actions"
    />
  );
}

export function TeamLayout() {
  return (
    <TeamReviewerAccessProvider>
      <GrowthPortalProvider
        basePath={teamGrowthBasePath}
        canManageAccounts={true}
      >
        <GrowthSelectedAccountProvider>
          <GrowthSelectedAdAccountProvider>
            <ChatPanelProvider>
              <TeamSidebarLayout />
            </ChatPanelProvider>
          </GrowthSelectedAdAccountProvider>
        </GrowthSelectedAccountProvider>
      </GrowthPortalProvider>
    </TeamReviewerAccessProvider>
  );
}
