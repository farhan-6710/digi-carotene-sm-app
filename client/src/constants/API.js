import { ACCOUNT_API } from "@/constants/api-addresses/accountApi";
import { ASSISTANT_API } from "@/constants/api-addresses/assistantApi";
import { CLIENTS_API } from "@/constants/api-addresses/clientsApi";
import { CRM_API } from "@/constants/api-addresses/crmApi";
import { DASHBOARD_API } from "@/constants/api-addresses/dashboardApi";
import { RESULTS_API } from "@/constants/api-addresses/resultsApi";
import { NOTIFICATIONS_API } from "@/constants/api-addresses/notificationsApi";
import { ORGANISATION_API } from "@/constants/api-addresses/organisationApi";
import { POSTS_API } from "@/constants/api-addresses/postsApi";
import { PRODUCTION_PLANS_API } from "@/constants/api-addresses/productionPlansApi";
import { PROJECTS_API } from "@/constants/api-addresses/projectsApi";
import { SEARCH_API } from "@/constants/api-addresses/searchApi";
import { SHARE_API } from "@/constants/api-addresses/shareApi";
import { SHOOT_BOOKINGS_API } from "@/constants/api-addresses/shootBookingsApi";
import { TASKS_API } from "@/constants/api-addresses/tasksApi";
import { TEAM_API } from "@/constants/api-addresses/teamApi";
import { TODOS_API } from "@/constants/api-addresses/todosApi";

// The address and method of every request to our server, one file for each area in api-addresses/
export const API_URL = {
  ...ACCOUNT_API,
  ...ASSISTANT_API,
  ...CLIENTS_API,
  ...CRM_API,
  ...DASHBOARD_API,
  ...RESULTS_API,
  ...NOTIFICATIONS_API,
  ...ORGANISATION_API,
  ...POSTS_API,
  ...PRODUCTION_PLANS_API,
  ...PROJECTS_API,
  ...SEARCH_API,
  ...SHARE_API,
  ...SHOOT_BOOKINGS_API,
  ...TASKS_API,
  ...TEAM_API,
  ...TODOS_API,
};
