import { useMemo } from "react";

import { CRM_BASE_PATH, MY_DAY_PATH } from "@/features/crm/constants/routes";
import { PRODUCTION_PLANNER_PATH } from "@/features/production-planner/constants/routes";
import { SHOOT_BOOKINGS_PATH } from "@/features/shoot-bookings/constants/shootBookings";
import { teamBasePath } from "@/features/team-portal-shell/constants/navigation";
import { teamShellConfig } from "@/features/team-portal-shell/constants/shellConfig";
import { useMyDayOverdueCount } from "@/features/team-portal-shell/hooks/useMyDayOverdueCount";
import { usePermissions } from "@/shared/hooks/usePermissions";
import type { ShellNavItem, ShellSidebarConfig } from "@/shared/types/components";
import { isPathAllowedForSalesRole, isSalesRole } from "@/shared/utils/salesRoleAccess";

/** CRM group with the overdue badge on the group and on its My Day link (once that link exists). */
function withMyDayBadge(item: ShellNavItem, overdue: number): ShellNavItem {
  return {
    ...item,
    badge: overdue,
    children: item.children?.map((child) =>
      child.to === MY_DAY_PATH ? { ...child, badge: overdue } : child,
    ),
  };
}

/** Team sidebar filtered by RBAC (e.g. CRM admin-only; editors hide posts; sales roles CRM-only). */
export function useTeamShellConfig(): ShellSidebarConfig {
  const { can, role } = usePermissions();
  const salesRole = isSalesRole(role);
  const overdue = useMyDayOverdueCount();
  const canReadCrm = can("crm.read");
  const canReadPosts = can("posts.read");
  const canReadTeam = can("team.read");
  const canReadClients = can("clients.read");
  const canReadProjects = can("projects.read");
  const canReadTasks = can("tasks.read");
  const canReadProductionPlans = can("productionPlans.read");

  return useMemo(() => {
    const nav = teamShellConfig.nav
      .map((item) => {
        if (salesRole && !isPathAllowedForSalesRole(item.to)) return null;
        if (item.to.startsWith(CRM_BASE_PATH)) {
          return canReadCrm ? withMyDayBadge(item, overdue) : null;
        }
        if (item.to === `${teamBasePath}/team-management` && !canReadTeam) {
          return null;
        }
        if (
          item.to === `${teamBasePath}/clients-management` &&
          !canReadClients
        ) {
          return null;
        }
        if (item.to === `${teamBasePath}/posts-management` && !canReadPosts) {
          return null;
        }
        if (item.to === `${teamBasePath}/tasks-management` && !canReadTasks) {
          return null;
        }

        if (!item.children) return item;

        const children = item.children.filter((child) => {
          if (child.to === PRODUCTION_PLANNER_PATH || child.to === SHOOT_BOOKINGS_PATH) {
            return canReadProductionPlans;
          }
          return canReadProjects;
        });

        if (children.length === 0) return null;
        return { ...item, children };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      ...teamShellConfig,
      nav,
      quickAction: canReadPosts ? teamShellConfig.quickAction : undefined,
    };
  }, [
    canReadClients,
    canReadCrm,
    canReadPosts,
    canReadProductionPlans,
    canReadProjects,
    canReadTasks,
    canReadTeam,
    overdue,
    salesRole,
  ]);
}
