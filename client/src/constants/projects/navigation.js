import { DEV_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/devProjectsRoutes";
import { OTHER_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/otherProjectsRoutes";
import { PRODUCTION_PLANNER_PATH } from "@/constants/routes/productionPlansRoutes";
import { PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/projectsRoutes";
import { SHOOT_BOOKINGS_PATH } from "@/constants/shoot-bookings/shootBookings";

export const projectsNav = [
  { label: "Social Media Projects", to: PROJECTS_MANAGEMENT_PATH },
  { label: "Development Projects", to: DEV_PROJECTS_MANAGEMENT_PATH },
  { label: "Other Projects", to: OTHER_PROJECTS_MANAGEMENT_PATH },
  { label: "Production Planner", to: PRODUCTION_PLANNER_PATH },
  { label: "Shoot Bookings", to: SHOOT_BOOKINGS_PATH },
];
