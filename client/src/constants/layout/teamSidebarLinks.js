import { primaryNav } from "@/constants/layout/teamNavigation";
import { BRAND } from "@/constants/shared/brand";

export const teamSidebarLinks = {
  homeLink: "/",
  portalLabel: BRAND.portals.team.label,
  nav: primaryNav,
  searchPlaceholder: "Search team portal pages...",
  quickAction: {
    title: "Quick Actions",
    description: "Review today's scheduled posts and open the content calendar.",
    buttonLabel: "View Posts",
    buttonTo: "/team-portal/posts-management",
  },
};
