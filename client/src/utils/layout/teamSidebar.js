import { TEAM_SEARCH_PAGES } from "@/constants/layout/teamSearchPages";
import { TEAM_SIDEBAR } from "@/constants/layout/teamSidebar";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";

// permission: { isAdmin, isAppOwner, can } from usePermission
function mayOpen(link, { isAdmin, isAppOwner, can }) {
  if (link.onlyAppOwner) return isAppOwner;
  if (link.onlyAdmin) return isAdmin;
  if (link.onlyWithout && can(link.onlyWithout)) return false;
  return !link.needs || can(link.needs);
}

// The groups of the team sidebar with the links that this role may open. The number of overdue follow-ups is on their link
export function getTeamSidebar(permission, overdue) {
  return TEAM_SIDEBAR.map((group) => ({
    ...group,
    links: group.links
      .filter((link) => mayOpen(link, permission))
      .map((link) => (link.to === FOLLOW_UPS_PATH ? { ...link, badge: overdue } : link)),
  })).filter((group) => group.links.length > 0);
}

// Every page that the search may find for this role. Without the other reports, "Analytics & Reports" is the sales
// report, so it comes once
export function getTeamSearchPages(permission) {
  const links = TEAM_SIDEBAR.flatMap((group) => group.links).filter((link) => mayOpen(link, permission));
  const isNew = (page) => !links.some((link) => link.to === page.to);
  return [...links, ...TEAM_SEARCH_PAGES.filter((page) => mayOpen(page, permission) && isNew(page))];
}
