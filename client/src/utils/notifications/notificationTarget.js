import { differenceInDays, format, formatDistanceStrict } from "date-fns";

import { NOTIFICATION_TYPES } from "@/constants/notifications/notificationTypes";
import { buildLeadDetailPath, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { buildTaskCommentsPath, buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { formatClock } from "@/utils/shoot-bookings/shootClockUtils";

// "5 minutes ago", and after a week the day, such as "Dec 10"
export function getSentText(createdAt, now = new Date()) {
  const sent = new Date(createdAt);
  return differenceInDays(now, sent) < 7 ? formatDistanceStrict(sent, now, { addSuffix: true }) : format(sent, "MMM d");
}

// What it is about: "Festival reel", "12 leads" when many were given at once, or a shoot with its client, day and time
export function getTargetName({ target, count }) {
  if (target.type === "leads") return `${count} leads`;
  if (target.type !== "shoot") return target.label;
  return `${target.label}, ${formatShootDay(target.shoot_date)}, ${formatClock(target.start_time)}`;
}

// The page a notification opens: the task, at its comments for a mention or reply, the plan, the lead, or the list of
// shoots or leads
export function getTargetPath({ type, target }) {
  if (target.type === "leads") return LEADS_PATH;
  if (target.type === "lead") return buildLeadDetailPath(target.id);
  if (target.type === "plan") return buildProductionPlanDetailPath(target.id);
  if (target.type === "shoot") return SHOOTS_PATH;
  return NOTIFICATION_TYPES[type].tab === "mentions" ? buildTaskCommentsPath(target.key) : buildTaskDetailPath(target.key);
}

const TARGET_PERMISSIONS = {
  leads: "leads.read",
  lead: "leads.read",
  plan: "productionPlans.read",
  shoot: "shoots.read",
};

// The permission that opens that page
export const getTargetPermission = ({ target }) => TARGET_PERMISSIONS[target.type] ?? "tasks.read";
