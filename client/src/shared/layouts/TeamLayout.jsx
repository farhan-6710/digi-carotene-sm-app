import { Navigate, useLocation } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TODAY_PATH } from "@/features/crm/constants/routes";
import { GrowthPortalProvider } from "@/features/growth-and-analytics/providers/GrowthPortalProvider";
import { GrowthSelectedAccountProvider } from "@/features/growth-and-analytics/providers/GrowthSelectedAccountProvider";
import { GrowthSelectedAdAccountProvider } from "@/features/growth-and-analytics/providers/GrowthSelectedAdAccountProvider";
import { teamGrowthBasePath } from "@/features/growth-and-analytics/constants/shared/navigation";
import { ChatPanelProvider } from "@/features/chat/providers/ChatPanelProvider";
import { QuickAdd } from "@/features/tasks-management/components/QuickAdd";
import { TaskShortcutsSheet } from "@/features/tasks-management/components/TaskShortcutsSheet";
import { TaskSearch } from "@/features/tasks-management/components/TaskSearch";
import { TeamHeaderActions } from "@/features/chat/components/TeamHeaderActions";
import { TeamReviewerAccessProvider } from "@/features/post-approvals/providers/TeamReviewerAccessProvider";
import { useTeamShellConfig } from "@/features/team-portal-shell/hooks/useTeamShellConfig";
import { AppShellLayout } from "@/shared/layouts/AppShellLayout";
import { isPathAllowedForSalesRole, isSalesRole } from "@/shared/utils/salesRoleAccess";

function TeamLayoutShell() {
  const sidebarConfig = useTeamShellConfig();
  const { teamRole } = useAuth();
  const location = useLocation();

  if (isSalesRole(teamRole) && !isPathAllowedForSalesRole(location.pathname)) {
    return <Navigate to={TODAY_PATH} replace />;
  }

  return (
    <AppShellLayout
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
              <TeamLayoutShell />
            </ChatPanelProvider>
          </GrowthSelectedAdAccountProvider>
        </GrowthSelectedAccountProvider>
      </GrowthPortalProvider>
    </TeamReviewerAccessProvider>
  );
}
