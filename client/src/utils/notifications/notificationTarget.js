import { differenceInDays, format, formatDistanceStrict } from "date-fns";

import { NOTIFICATION_TYPES } from "@/constants/notifications/notificationTypes";
import {
  buildClientProductionPlanDetailPath,
  buildClientTaskDetailPath,
  CLIENT_SHOOTS_PATH,
} from "@/constants/routes/clientPortalRoutes";
import { buildLeadDetailPath, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { buildTaskCommentsPath, buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { formatClock } from "@/utils/shoot-bookings/shootTimes";

// "5 minutes ago", and after a week the day, such as "Dec 10"
export function getSentText(createdAt, now = new Date()) {
  const sent = new Date(createdAt);
  return differenceInDays(now, sent) < 7 ? formatDistanceStrict(sent, now, { addSuffix: true }) : format(sent, "MMM d");
}

// What it is about: "Festival reel", "12 leads" when many were given at once, how many contents of a
// plan to approve, or a shoot with its day and time. The team also reads whose shoot it is
export function getTargetName({ type, target, count }, isClient) {
  if (target.type === "leads") return `${count} leads`;
  if (type === "approval_needed") return `${count} ${count === 1 ? "content" : "contents"} in ${target.label}`;
  if (target.type !== "shoot") return target.label;
  const time = `${formatShootDay(target.shoot_date)}, ${formatClock(target.start_time)}`;
  return isClient ? time : `${target.label}, ${time}`;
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

// The page it opens in the client portal: the plan, the list of shoots or the task
export function getClientTargetPath({ target }) {
  if (target.type === "plan") return buildClientProductionPlanDetailPath(target.id);
  return target.type === "shoot" ? CLIENT_SHOOTS_PATH : buildClientTaskDetailPath(target.id);
}

const TARGET_PERMISSIONS = {
  leads: "leads.read",
  lead: "leads.read",
  plan: "productionPlans.read",
  shoot: "shoots.read",
};

// The permission that opens that page
export const getTargetPermission = ({ target }) => TARGET_PERMISSIONS[target.type] ?? "tasks.read";
