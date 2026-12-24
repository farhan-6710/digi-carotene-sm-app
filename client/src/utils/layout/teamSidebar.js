import { TEAM_SEARCH_PAGES } from "@/constants/layout/teamSearchPages";
import { TEAM_SIDEBAR } from "@/constants/layout/teamSidebar";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { isPathAllowedForSalesRole, isSalesRole } from "@/utils/shared/salesRoleAccess";

// permissions: { role, can, canCrm } from usePermissions
function mayOpen(link, { role, can, canCrm }) {
  if (isSalesRole(role) && !isPathAllowedForSalesRole(link.to)) return false;
  if (link.onlySales && !isSalesRole(role)) return false;
  if (link.needsCrm) return canCrm(link.needsCrm);
  return !link.needs || can(link.needs);
}

// The groups of the team sidebar with the links that this role may open. The number of overdue follow-ups is on their link
export function getTeamSidebar(permissions, overdue) {
  return TEAM_SIDEBAR.map((group) => ({
    ...group,
    links: group.links
      .filter((link) => mayOpen(link, permissions))
      .map((link) => (link.to === FOLLOW_UPS_PATH ? { ...link, badge: overdue } : link)),
  })).filter((group) => group.links.length > 0);
}

// Every page that the search may find for this role. "Analytics & Reports" of the sales roles is the sales report, so it comes once
export function getTeamSearchPages(permissions) {
  const links = TEAM_SIDEBAR.flatMap((group) => group.links).filter((link) => mayOpen(link, permissions));
  const isNew = (page) => !links.some((link) => link.to === page.to);
  return [...links, ...TEAM_SEARCH_PAGES.filter((page) => mayOpen(page, permissions) && isNew(page))];
}
