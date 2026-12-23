import { teamBasePath } from "@/constants/layout/teamNavigation";
import { teamSidebarLinks } from "@/constants/layout/teamSidebarLinks";
import { CRM_BASE_PATH, TODAY_PATH } from "@/constants/routes/crmRoutes";
import { PRODUCTION_PLANNER_PATH } from "@/constants/routes/productionPlansRoutes";
import { SHOOT_BOOKINGS_PATH } from "@/constants/shoot-bookings/shootBookings";
import { isPathAllowedForSalesRole, isSalesRole } from "@/utils/shared/salesRoleAccess";

// What someone needs to see a link. A link that is not here is for everyone
const LINK_PERMISSIONS = {
  [`${teamBasePath}/team-management`]: "team.read",
  [`${teamBasePath}/clients-management`]: "clients.read",
  [`${teamBasePath}/posts-management`]: "posts.read",
  [`${teamBasePath}/tasks`]: "tasks.read",
  [PRODUCTION_PLANNER_PATH]: "productionPlans.read",
  [SHOOT_BOOKINGS_PATH]: "productionPlans.read",
};

// The number of overdue follow-ups shows on the CRM link and on Today below it
function withOverdueBadge(item, overdue) {
  const children = item.children?.map((child) => (child.to === TODAY_PATH ? { ...child, badge: overdue } : child));
  return { ...item, badge: overdue, children };
}

// The links of the team sidebar that this role may open. can: from usePermissions
export function getTeamSidebar({ can, role, overdue }) {
  const nav = teamSidebarLinks.nav.flatMap((item) => {
    if (isSalesRole(role) && !isPathAllowedForSalesRole(item.to)) return [];
    if (item.to.startsWith(CRM_BASE_PATH)) return can("crm.read") ? [withOverdueBadge(item, overdue)] : [];

    const permission = LINK_PERMISSIONS[item.to];
    if (permission && !can(permission)) return [];
    if (!item.children) return [item];

    // Without a rule of its own, a link in a list needs access to projects
    const children = item.children.filter((child) => can(LINK_PERMISSIONS[child.to] ?? "projects.read"));
    return children.length > 0 ? [{ ...item, children }] : [];
  });

  return { ...teamSidebarLinks, nav, quickAction: can("posts.read") ? teamSidebarLinks.quickAction : undefined };
}
