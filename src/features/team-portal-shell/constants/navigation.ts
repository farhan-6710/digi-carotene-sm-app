import type { ShellNavIconKey } from "@/shared/constants/shellNavIcons";
import { crmNav } from "@/features/crm/constants/navigation";
import { MY_DAY_PATH } from "@/features/crm/constants/routes";
import { growthNav } from "@/features/growth-and-analytics/constants/shared/navigation";
import { projectsNav } from "@/features/sm-projects/constants/navigation";
import { PROJECTS_MANAGEMENT_PATH } from "@/features/sm-projects/constants/routes";
import { BRAND } from "@/shared/constants/brand";
import { TEAM_PORTAL_BASE_PATH } from "@/shared/constants/routes";

export type NavIconKey = ShellNavIconKey;

export type NavItem = {
  label: string;
  to: string;
  icon: NavIconKey;
  children?: { label: string; to: string }[];
};

export const teamBasePath = TEAM_PORTAL_BASE_PATH;

export const primaryNav: NavItem[] = [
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
    to: `${teamBasePath}/tasks-management`,
    icon: "tasks",
  },
  {
    label: "CRM",
    to: MY_DAY_PATH,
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
} as const;
