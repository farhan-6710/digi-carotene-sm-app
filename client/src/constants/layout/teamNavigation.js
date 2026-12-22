import { crmNav } from "@/constants/crm/navigation";
import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { growthNav } from "@/constants/growth/shared/navigation";
import { projectsNav } from "@/constants/projects/navigation";
import { PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/projectsRoutes";
import { BRAND } from "@/constants/shared/brand";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const teamBasePath = TEAM_PORTAL_BASE_PATH;

export const primaryNav = [
  { label: "Dashboard", to: `${teamBasePath}/dashboard`, icon: "dashboard" },
  { label: "Team", to: `${teamBasePath}/team-management`, icon: "team" },
  { label: "Clients", to: `${teamBasePath}/clients-management`, icon: "clients" },
  {
    label: "Projects",
    to: PROJECTS_MANAGEMENT_PATH,
    icon: "projects",
    children: projectsNav,
  },
  { label: "Posts", to: `${teamBasePath}/posts-management`, icon: "posts" },
  {
    label: "Tasks",
    to: `${teamBasePath}/tasks`,
    icon: "tasks",
  },
  {
    label: "CRM",
    to: TODAY_PATH,
    icon: "crm",
    children: crmNav,
  },
  {
    label: "Notifications",
    to: `${teamBasePath}/notifications`,
    icon: "notifications",
  },
  { label: "Analytics", to: `${teamBasePath}/analytics`, icon: "analytics" },
  {
    label: "Growth & Analytics",
    to: `${teamBasePath}/growth-and-analytics`,
    icon: "growth",
    children: growthNav,
  },
  { label: "Reports", to: `${teamBasePath}/reports`, icon: "reports" },
  { label: "Account", to: `${teamBasePath}/account`, icon: "account" },
  { label: "Settings", to: `${teamBasePath}/settings`, icon: "settings" },
];

export const appMeta = {
  name: BRAND.name,
  portalLabel: BRAND.portals.team.label,
  userInitials: "D",
};
