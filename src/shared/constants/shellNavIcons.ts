import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  CalendarClock,
  Camera,
  ClipboardList,
  ContactRound,
  FileBarChart2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LineChart,
  ListTodo,
  Megaphone,
  PlugZap,
  Settings,
  TrendingUp,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";

export type ShellNavIconKey =
  | "dashboard"
  | "posts"
  | "projects"
  | "clients"
  | "team"
  | "analytics"
  | "reports"
  | "notifications"
  | "account"
  | "settings"
  | "growth"
  | "contentPerformance"
  | "campaigns"
  | "customReport"
  | "manageAccounts"
  | "productionPlanner"
  | "shootBookings"
  | "tasks"
  | "crm";

export const shellNavIcons: Record<ShellNavIconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  posts: CalendarClock,
  projects: FolderKanban,
  clients: Users,
  team: UserCog,
  analytics: BarChart3,
  growth: TrendingUp,
  reports: FileText,
  notifications: Bell,
  account: UserRound,
  settings: Settings,
  contentPerformance: LineChart,
  campaigns: Megaphone,
  customReport: FileBarChart2,
  manageAccounts: PlugZap,
  productionPlanner: ClipboardList,
  shootBookings: Camera,
  tasks: ListTodo,
  crm: ContactRound,
};
