import { Building2, CalendarClock, Camera, ClipboardCheck, ListTodo, Sun, UserPlus, Users } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A number as text. What did not load is undefined: its card shows "—", never 0
const countText = (count) => String(count ?? "—");

const card = (id, icon, label, count, description, href, iconColor = "primary") => ({
  id, icon, label, value: countText(count), description, href, iconColor,
});

// Every number card the Dashboard can show. The role decides which four of them, and one of those is orange
export function buildDashboardNumbers({ clients, teamMembers, leadCounts, tasks, plans }, memberId, now = new Date()) {
  const ownTasks = tasks?.filter((task) => isAssigned(task, memberId));
  const today = serializeUrlDate(now);

  return {
    people: [
      card("team-members", Users, "Team members", teamMembers?.length, "On the team now", TEAM_PATH),
      card(
        "clients", Building2, "Active clients",
        clients?.filter((client) => client.is_active).length, "Marked active", CLIENTS_PATH,
      ),
    ],
    leads: [
      card("new-leads-today", UserPlus, "New leads", leadCounts?.new_today, "Added today", FOLLOW_UPS_PATH),
      card(
        "late-follow-ups", CalendarClock, "Late follow-ups",
        leadCounts?.overdue, "Open leads with a late step", FOLLOW_UPS_PATH, "accent",
      ),
    ],
    openTasks: card("open-tasks", ListTodo, "Open tasks", ownTasks?.length, "Given to you", TASKS_PATH),
    dueToday: card(
      "due-today", Sun, "Due today",
      ownTasks?.filter((task) => task.eta_date === today).length, "Your tasks", TASKS_PATH,
    ),
    toReview: card(
      "to-review", ClipboardCheck, "To review",
      tasks?.filter((task) => isReviewer(task, memberId)).length, "Tasks that wait for you", buildWaitingTasksPath("reviews"),
    ),
    shoots: card(
      "next-shoots", Camera, "Next shoots",
      plans && getNextShoots(plans, now).length, `In the next ${NEXT_SHOOTS_DAYS} days`, SHOOTS_PATH, "accent",
    ),
  };
}
