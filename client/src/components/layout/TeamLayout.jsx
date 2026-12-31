import { useEffect } from "react";

import { AppLayout } from "@/components/layout/AppLayout";
import { QuickAdd } from "@/components/tasks/quick-add/QuickAdd";
import { TaskShortcutsDialog } from "@/components/tasks/TaskShortcutsDialog";
import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { useOverdueFollowUpsCount } from "@/hooks/follow-ups/useOverdueFollowUpsCount";
import { usePermission } from "@/hooks/shared/usePermission";
import { listenForChanges } from "@/lib/socket";
import { getTeamSearchPages, getTeamSidebar } from "@/utils/layout/teamSidebar";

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
      <AppLayout
        homePath={homePath}
        portalName="Team portal"
        sidebar={sidebar}
        hasNewMenu
        header={{
          search: { pages: getTeamSearchPages(permission), findsRecords: true },
          accountPath: ACCOUNT_PATH,
          settingsPath: GENERAL_SETTINGS_PATH,
          notificationsPath: NOTIFICATIONS_PATH,
        }}
      />
      {permission.can("tasks.create") ? <QuickAdd /> : null}
      {permission.can("tasks.read") ? <TaskShortcutsDialog /> : null}
    </>
  );
}
