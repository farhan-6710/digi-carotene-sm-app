import { Bell, CalendarDays, Camera, ChartColumn, Clapperboard, FolderKanban, House, ListTodo, UserRound } from "lucide-react";

import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import {
  CLIENT_ACCOUNT_PATH,
  CLIENT_NOTIFICATIONS_PATH,
  CLIENT_PLANS_PATH,
  CLIENT_POSTS_PATH,
  CLIENT_PROJECTS_PATH,
  CLIENT_RESULTS_PATH,
  CLIENT_SHOOTS_PATH,
  CLIENT_TASKS_PATH,
} from "@/constants/routes/clientPortalRoutes";

// The sidebar of the client portal. On a phone its first links are in the bar at the bottom. words: what the search finds a page by too, such as its old name
export const CLIENT_SIDEBAR = [
  {
    heading: "",
    links: [
      { label: "Home", to: CLIENT_HOME, Icon: House, words: "dashboard" },
      { label: "Posts", to: CLIENT_POSTS_PATH, Icon: CalendarDays },
      { label: "Plans", to: CLIENT_PLANS_PATH, Icon: Clapperboard, words: "production planner" },
      { label: "Shoots", to: CLIENT_SHOOTS_PATH, Icon: Camera, words: "bookings" },
      { label: "Projects", to: CLIENT_PROJECTS_PATH, Icon: FolderKanban },
      { label: "Tasks", to: CLIENT_TASKS_PATH, Icon: ListTodo },
      { label: "Results", to: CLIENT_RESULTS_PATH, Icon: ChartColumn, words: "growth analytics overview" },
    ],
  },
];

// These are in the header, so only the search finds them
export const CLIENT_HEADER_PAGES = [
  { label: "Notifications", to: CLIENT_NOTIFICATIONS_PATH, Icon: Bell },
  { label: "Account", to: CLIENT_ACCOUNT_PATH, Icon: UserRound, words: "profile password" },
];
