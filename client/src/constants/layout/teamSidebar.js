import {
  BriefcaseBusiness, CalendarDays, Camera, ChartColumn, Clapperboard, FileChartColumn, Funnel, FolderKanban,
  Handshake, LayoutDashboard, ListTodo, Megaphone, PhoneCall, Settings, Users,
} from "lucide-react";

import { DASHBOARD_PATH } from "@/constants/routes/authRoutes";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH, MEETINGS_PATH } from "@/constants/routes/crmRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { POSTS_REPORT_PATH, ANALYTICS_REPORTS_PATH, SALES_REPORT_PATH } from "@/constants/routes/analyticsReportsRoutes";
import { GENERAL_SETTINGS_PATH, SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { ADS_PATH, SOCIAL_MEDIA_PATH } from "@/constants/routes/socialMediaRoutes";
import { TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";

// The sidebar of the team portal, sorted by job. needs: the permission to see a link. area: the address that all pages
// of the link start with, when that is not `to`. words: what the search finds it by too, such as its old name
export const TEAM_SIDEBAR = [
  {
    heading: "",
    links: [
      { label: "Dashboard", to: DASHBOARD_PATH, Icon: LayoutDashboard, words: "home today" },
      { label: "Tasks", to: TASKS_PATH, Icon: ListTodo, needs: "tasks.read", words: "my tasks" },
    ],
  },
  {
    heading: "Content",
    links: [
      { label: "Posts", to: POSTS_PATH, Icon: CalendarDays, needs: "posts.read", words: "postings calendar" },
      { label: "Production plans", to: PLANS_PATH, Icon: Clapperboard, needs: "productionPlans.read", words: "planner" },
      { label: "Shoots", to: SHOOTS_PATH, Icon: Camera, needs: "productionPlans.read", words: "bookings" },
    ],
  },
  {
    heading: "Clients",
    links: [
      { label: "Clients", to: CLIENTS_PATH, Icon: BriefcaseBusiness, needs: "clients.read" },
      { label: "Projects", to: PROJECTS_PATH, Icon: FolderKanban, needs: "projects.read", words: "social media" },
    ],
  },
  {
    heading: "Sales",
    links: [
      { label: "Follow-ups", to: FOLLOW_UPS_PATH, Icon: PhoneCall, needs: "crm.read", words: "crm today followups" },
      { label: "Leads", to: LEADS_PATH, Icon: Funnel, needs: "crm.read", words: "crm" },
      { label: "Meetings", to: MEETINGS_PATH, Icon: Handshake, needs: "crm.read", words: "crm" },
    ],
  },
  {
    heading: "Results",
    links: [
      { label: "Social media", to: SOCIAL_MEDIA_PATH, Icon: ChartColumn, needs: "projects.read", words: "growth overview" },
      { label: "Ads", to: ADS_PATH, Icon: Megaphone, needs: "projects.read", words: "campaign analytics growth" },
      { label: "Analytics & Reports", to: POSTS_REPORT_PATH, area: ANALYTICS_REPORTS_PATH, Icon: FileChartColumn, needs: "projects.read", words: "posts report" },
      { label: "Analytics & Reports", to: SALES_REPORT_PATH, area: ANALYTICS_REPORTS_PATH, Icon: FileChartColumn, onlySales: true, words: "sales crm overview" },
    ],
  },
  {
    heading: "Agency",
    links: [
      { label: "Team", to: TEAM_PATH, Icon: Users, needs: "team.read", words: "members people" },
      { label: "Settings", to: GENERAL_SETTINGS_PATH, area: SETTINGS_PATH, Icon: Settings },
    ],
  },
];

// The links in the bar at the bottom of a phone. "New" comes in the middle, "Menu" at the end
export const TEAM_PHONE_BAR = [DASHBOARD_PATH, TASKS_PATH, POSTS_PATH];
export const SALES_PHONE_BAR = [FOLLOW_UPS_PATH, LEADS_PATH, TASKS_PATH];
