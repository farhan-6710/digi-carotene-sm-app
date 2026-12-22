import { clientMeta, clientNav } from "@/constants/layout/clientNavigation";
import { CLIENT_POSTS_PATH } from "@/constants/routes/clientPortalRoutes";

export const clientSidebarLinks = {
  homeLink: "/client-portal/dashboard",
  initials: clientMeta.userInitials,
  brandName: clientMeta.name,
  brandSubtitle: clientMeta.portalLabel,
  nav: clientNav,
  searchPlaceholder: "Search client portal pages...",
  quickAction: {
    title: "Your content",
    description: "View your posts, projects, and production plans.",
    buttonLabel: "View Posts",
    buttonTo: CLIENT_POSTS_PATH,
  },
};
