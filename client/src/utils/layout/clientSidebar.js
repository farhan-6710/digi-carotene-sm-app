import { buildClientGrowthNav } from "@/constants/growth/shared/navigation";
import { clientSidebarLinks } from "@/constants/layout/clientSidebarLinks";
import { CLIENT_GROWTH_BASE_PATH } from "@/constants/routes/clientPortalRoutes";

// The links of the client sidebar. Growth lists only the pages of the accounts that are connected
export function getClientSidebar({ hasOrganic, hasAds }) {
  const growthChildren = buildClientGrowthNav({ hasOrganic, hasAds }).map(({ label, to }) => ({ label, to }));
  const nav = clientSidebarLinks.nav.map((item) =>
    item.to.startsWith(CLIENT_GROWTH_BASE_PATH) ? { ...item, children: growthChildren } : item,
  );
  return { ...clientSidebarLinks, nav };
}
