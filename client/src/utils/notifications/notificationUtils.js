import { differenceInDays, format, formatDistanceToNowStrict } from "date-fns";

import { buildLeadDetailPath, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { buildTaskDetailPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";

// The page of the thing a notification is about: a lead or a task
export function getNotificationPath({ notification_type, related_id }) {
  if (notification_type === "lead_assigned") return related_id ? buildLeadDetailPath(related_id) : LEADS_PATH;
  return related_id ? buildTaskDetailPath(related_id) : TASKS_PATH;
}

// "5 minutes ago", and after a week the day, such as "Dec 10"
export function getSentText(createdAt, now = new Date()) {
  const sent = new Date(createdAt);
  return differenceInDays(now, sent) < 7 ? formatDistanceToNowStrict(sent, { addSuffix: true }) : format(sent, "MMM d");
}
