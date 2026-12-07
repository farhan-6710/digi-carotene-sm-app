import type { ShellSidebarConfig } from "@/shared/types/shell";
import { appMeta, primaryNav } from "@/features/team-portal-shell/constants/navigation";

export const teamShellConfig: ShellSidebarConfig = {
  homeLink: "/",
  initials: appMeta.userInitials,
  brandName: appMeta.name,
  brandSubtitle: appMeta.portalLabel,
  nav: primaryNav,
  searchPlaceholder: "Search team portal pages...",
  quickAction: {
    title: "Quick Actions",
    description: "Review today's scheduled posts and open the content calendar.",
    buttonLabel: "View Posts",
    buttonTo: "/team-portal/posts-management",
  },
};
