import { ACCOUNT_API } from "@/constants/api-addresses/accountApi";
import { ASSISTANT_API } from "@/constants/api-addresses/assistantApi";
import { CRM_API } from "@/constants/api-addresses/crmApi";
import { GROWTH_API } from "@/constants/api-addresses/growthApi";
import { NOTIFICATIONS_API } from "@/constants/api-addresses/notificationsApi";
import { ORGANISATION_API } from "@/constants/api-addresses/organisationApi";
import { PEOPLE_API } from "@/constants/api-addresses/peopleApi";
import { POSTS_API } from "@/constants/api-addresses/postsApi";
import { PRODUCTION_API } from "@/constants/api-addresses/productionApi";
import { PROJECTS_API } from "@/constants/api-addresses/projectsApi";
import { SEARCH_API } from "@/constants/api-addresses/searchApi";
import { TASKS_API } from "@/constants/api-addresses/tasksApi";
import { TODOS_API } from "@/constants/api-addresses/todosApi";
import { DASHBOARD_API } from "@/constants/api-addresses/dashboardApi";

// The address and method of every request to our server, one file for each area in api-addresses/
export const API_URL = {
  ...ACCOUNT_API,
  ...ORGANISATION_API,
  ...PEOPLE_API,
  ...PROJECTS_API,
  ...POSTS_API,
  ...PRODUCTION_API,
  ...TODOS_API,
  ...NOTIFICATIONS_API,
  ...CRM_API,
  ...SEARCH_API,
  ...TASKS_API,
  ...DASHBOARD_API,
  ...GROWTH_API,
  ...ASSISTANT_API,
};
