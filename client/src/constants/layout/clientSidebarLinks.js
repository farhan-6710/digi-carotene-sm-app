import { clientNav } from "@/constants/layout/clientNavigation";
import { CLIENT_POSTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { BRAND } from "@/constants/shared/brand";

export const clientSidebarLinks = {
  homeLink: "/client-portal/dashboard",
  portalLabel: BRAND.portals.client.label,
  nav: clientNav,
  searchPlaceholder: "Search client portal pages...",
  quickAction: {
    title: "Your content",
    description: "View your posts, projects, and production plans.",
    buttonLabel: "View Posts",
    buttonTo: CLIENT_POSTS_PATH,
  },
};
