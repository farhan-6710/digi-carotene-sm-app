import { format, startOfMonth, subMonths } from "date-fns";
import { Building2, CalendarClock, Camera, ClipboardCheck, ListTodo, Sun, UserPlus, Users } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { getChangePercent } from "@/utils/growth/social-media/comparePeriods";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A number as text. What did not load is undefined: its card shows "—", never 0
const countText = (count) => String(count ?? "—");

const card = (id, icon, label, count, description, href) => ({
  id, icon, label, value: countText(count), href, ...description,
});

// How many of these were added this month, or what the number means when there are none
function describeAdded(rows, now, otherwise) {
  const added = rows?.filter((row) => new Date(row.created_at) >= startOfMonth(now)).length;
  return added ? { change: { text: `${added} new`, isGood: true }, description: "this month" } : { description: otherwise };
}

// The new leads of this month against the same days of the month before
function describeNewLeads(leadCounts, now) {
  if (leadCounts?.new_last_month === undefined) return { description: "Compared with last month" };
  const before = leadCounts.new_last_month;
  const description = `${before} by ${format(subMonths(now, 1), "MMM d")}`;
  const percent = getChangePercent(leadCounts.new_this_month, before);
  if (!percent) return { description };
  return {
    change: { text: `${Math.abs(percent)}%`, isGood: percent > 0, direction: percent > 0 ? "up" : "down" },
    description: `from ${description}`,
  };
}

// The late follow-ups: how many of them became late in the last 7 days
function describeLate(leadCounts) {
  if (leadCounts?.newly_overdue === undefined) return { description: "Open leads with a late step" };
  if (leadCounts.overdue === 0) return { change: { text: "None late", isGood: true } };
  if (leadCounts.newly_overdue === 0) return { description: "None new in the last 7 days" };
  return { change: { text: `${leadCounts.newly_overdue} new`, isGood: false }, description: "in the last 7 days" };
}

// The own open tasks: how many of them are late
function describeOpenTasks(tasks, today) {
  const late = tasks?.filter((task) => task.eta_date && task.eta_date < today).length;
  return late ? { change: { text: `${late} late`, isGood: false } } : { description: "Given to you" };
}

// Every number card the Dashboard can show. The role decides which four of them
export function buildDashboardNumbers({ clients, teamMembers, leadCounts, tasks, plans }, memberId, now = new Date()) {
  const ownTasks = tasks?.filter((task) => isAssigned(task, memberId));
  const today = serializeUrlDate(now);
  const activeClients = clients?.filter((client) => client.is_active);

  return {
    people: [
      card(
        "team-members", Users, "Team members",
        teamMembers?.length, describeAdded(teamMembers, now, "On the team now"), TEAM_PATH,
      ),
      card(
        "clients", Building2, "Active clients",
        activeClients?.length, describeAdded(activeClients, now, "Marked active"), CLIENTS_PATH,
      ),
    ],
    leads: [
      card(
        "new-leads", UserPlus, "New leads this month",
        leadCounts?.new_this_month, describeNewLeads(leadCounts, now), FOLLOW_UPS_PATH,
      ),
      card(
        "late-follow-ups", CalendarClock, "Late follow-ups",
        leadCounts?.overdue, describeLate(leadCounts), FOLLOW_UPS_PATH,
      ),
    ],
    openTasks: card("open-tasks", ListTodo, "Open tasks", ownTasks?.length, describeOpenTasks(ownTasks, today), TASKS_PATH),
    dueToday: card(
      "due-today", Sun, "Due today",
      ownTasks?.filter((task) => task.eta_date === today).length, { description: "Your tasks" }, TASKS_PATH,
    ),
    toReview: card(
      "to-review", ClipboardCheck, "To review",
      tasks?.filter((task) => isReviewer(task, memberId)).length, { description: "Tasks that wait for you" }, buildWaitingTasksPath("reviews"),
    ),
    shoots: card(
      "next-shoots", Camera, "Next shoots",
      plans && getNextShoots(plans, now).length, { description: `In the next ${NEXT_SHOOTS_DAYS} days` }, SHOOTS_PATH,
    ),
  };
}
