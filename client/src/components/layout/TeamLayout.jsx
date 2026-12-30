import { useEffect } from "react";

import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { QuickAdd } from "@/components/tasks/QuickAdd";
import { TaskShortcutsDialog } from "@/components/tasks/TaskShortcutsDialog";
import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { useOverdueFollowUpsCount } from "@/hooks/crm/useOverdueFollowUpsCount";
import { usePermission } from "@/hooks/shared/usePermission";
import { listenForChanges } from "@/lib/socket";
import { getPhoneBar, getTeamSearchPages, getTeamSidebar } from "@/utils/layout/teamSidebar";

// The frame around every page of the team portal. It shows only what the role of this member opens
export function TeamLayout() {
  const { homePath } = useAuth();
  const permission = usePermission();
  const overdue = useOverdueFollowUpsCount();
  const sidebar = getTeamSidebar(permission, overdue);

  // Keep tasks, notifications and what the role opens up to date on every page
  useEffect(listenForChanges, []);

  return (
    <>
      <SidebarLayout
        homePath={homePath}
        portalName="Team portal"
        sidebar={sidebar}
        phoneBar={getPhoneBar(sidebar)}
        newMenu
        header={{
          search: { pages: getTeamSearchPages(permission), findsRecords: true },
          accountPath: ACCOUNT_PATH,
          settingsPath: GENERAL_SETTINGS_PATH,
          hasNotifications: true,
        }}
      />
      {permission.can("tasks.create") ? <QuickAdd /> : null}
      {permission.can("tasks.read") ? <TaskShortcutsDialog /> : null}
    </>
  );
}
