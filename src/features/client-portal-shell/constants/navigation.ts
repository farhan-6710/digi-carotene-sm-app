import type { ShellNavIconKey } from "@/shared/constants/shellNavIcons";
import { CLIENT_SHOOT_BOOKINGS_PATH } from "@/features/client-portal/constants/routes";
import { clientGrowthNav } from "@/features/growth-and-analytics/constants/shared/navigation";
import { BRAND } from "@/shared/constants/brand";
import { CLIENT_PORTAL_BASE_PATH } from "@/shared/constants/routes";

export type ClientNavIconKey = Extract<
  ShellNavIconKey,
  | "dashboard"
  | "posts"
  | "projects"
  | "productionPlanner"
  | "shootBookings"
  | "growth"
  | "account"
  | "tasks"
>;

export type ClientNavItem = {
  label: string;
  to: string;
  icon: ClientNavIconKey;
  children?: { label: string; to: string }[];
};

export const clientNav: ClientNavItem[] = [
  { label: "Dashboard", to: `${CLIENT_PORTAL_BASE_PATH}/dashboard`, icon: "dashboard" },
  { label: "Projects", to: `${CLIENT_PORTAL_BASE_PATH}/projects`, icon: "projects" },
  { label: "Posts", to: `${CLIENT_PORTAL_BASE_PATH}/posts`, icon: "posts" },
  {
    label: "Tasks",
    to: `${CLIENT_PORTAL_BASE_PATH}/tasks-management`,
    icon: "tasks",
  },
  {
    label: "Production Planner",
    to: `${CLIENT_PORTAL_BASE_PATH}/production-planner`,
    icon: "productionPlanner",
  },
  {
    label: "Shoot Bookings",
    to: CLIENT_SHOOT_BOOKINGS_PATH,
    icon: "shootBookings",
  },
  {
    label: "Growth & Analytics",
    to: `${CLIENT_PORTAL_BASE_PATH}/growth-and-analytics`,
    icon: "growth",
    children: clientGrowthNav.map(({ label, to }) => ({ label, to })),
  },
  { label: "Account", to: `${CLIENT_PORTAL_BASE_PATH}/account`, icon: "account" },
];

export const clientMeta = {
  name: BRAND.name,
  portalLabel: BRAND.portals.client.label,
  userInitials: "DC",
};
