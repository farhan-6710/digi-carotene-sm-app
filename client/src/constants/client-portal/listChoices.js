import { CLIENT_PLANS_PATH, CLIENT_POSTS_PATH, CLIENT_SHOOTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { CLIENT_TASKS_PATH } from "@/constants/routes/clientPortalTaskRoutes";
import { SHOOT_BOOKING_STATUS_PARAM } from "@/constants/shoot-bookings/shootBookings";

// The choices above the lists of the client portal. The first one is what opens. The chosen one is in the address: ?show=
export const CLIENT_LIST_PARAM = "show";

export const CLIENT_POSTS_CHOICES = [
  { id: "coming", label: "Coming up" },
  { id: "posted", label: "Posted" },
  { id: "all", label: "All" },
];
export const CLIENT_PLANS_CHOICES = [
  { id: "all", label: "All plans" },
  { id: "approve", label: "To approve" },
];
export const CLIENT_TASKS_CHOICES = [
  { id: "open", label: "Open" },
  { id: "waiting", label: "Waiting for you" },
  { id: "closed", label: "Finished" },
];

export const CLIENT_POSTED_PATH = `${CLIENT_POSTS_PATH}?${CLIENT_LIST_PARAM}=posted`;
export const CLIENT_PLANS_TO_APPROVE_PATH = `${CLIENT_PLANS_PATH}?${CLIENT_LIST_PARAM}=approve`;
export const CLIENT_WAITING_TASKS_PATH = `${CLIENT_TASKS_PATH}?${CLIENT_LIST_PARAM}=waiting`;
export const CLIENT_BOOKED_SHOOTS_PATH = `${CLIENT_SHOOTS_PATH}?${SHOOT_BOOKING_STATUS_PARAM}=booked`;
