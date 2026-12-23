import { CalendarDays, Camera, ChartColumn, Clapperboard, FolderKanban, House, ListTodo, UserRound } from "lucide-react";

import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import {
  CLIENT_ACCOUNT_PATH,
  CLIENT_PLANS_PATH,
  CLIENT_POSTS_PATH,
  CLIENT_PROJECTS_PATH,
  CLIENT_RESULTS_PATH,
  CLIENT_SHOOTS_PATH,
} from "@/constants/routes/clientPortalRoutes";
import { CLIENT_TASKS_PATH } from "@/constants/routes/clientPortalTaskRoutes";

// The sidebar of the client portal. words: what the search finds a page by too, such as its old name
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

// The links in the bar at the bottom of a phone. "Menu" comes at the end
export const CLIENT_PHONE_BAR = [CLIENT_HOME, CLIENT_POSTS_PATH, CLIENT_PLANS_PATH, CLIENT_SHOOTS_PATH];

// In the menu of the picture in the header, so only the search finds it
export const CLIENT_ACCOUNT_PAGE = { label: "Account", to: CLIENT_ACCOUNT_PATH, Icon: UserRound, words: "profile password" };
