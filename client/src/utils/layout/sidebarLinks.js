// Whether the open page belongs to this link of the sidebar or of the bar at the bottom of a phone
export function isLinkOpen({ to, area = to }, pathname) {
  return pathname === area || pathname.startsWith(`${area}/`);
}

// The links in the bar at the bottom of a phone: the first ones of the sidebar. The bar has five places, one is for
// Menu and in the team portal one for New
export function getBottomNavLinks(sidebar, hasNewMenu) {
  return sidebar.flatMap((group) => group.links).slice(0, hasNewMenu ? 3 : 4);
}
