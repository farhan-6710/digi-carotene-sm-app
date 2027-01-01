import { Building2, CalendarClock, Camera, ClipboardCheck, ListTodo, Sun, UserPlus, Users } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { formatShortDays, getDaysBefore, periodInWords } from "@/utils/dashboard/numbersPeriod";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { getChangePercent } from "@/utils/results/social-media/comparePeriods";
import { toIsoDay } from "@/utils/shared/isoDay";
import { formatPeriod } from "@/utils/shared/periods";

// A number as text. What did not load is undefined: its card shows "—", never 0
const countText = (count) => String(count ?? "—");

// note: for which time the number is
const card = (id, icon, label, note, count, description, href) => ({
  id, icon, label, note, value: countText(count), href, ...description,
});

// Own dates are short, so that they fit on the card: "Dec 1 – Dec 7"
const getPeriodNote = ({ period, range }) => (period.mode === "range" ? formatShortDays(range) : formatPeriod(period));

// How many of these were added in the period. For "All" it says what the number means
function describeAdded(rows, { period, range }, meaning) {
  if (!rows || !range) return { description: meaning };
  const added = rows.filter(({ created_at }) => new Date(created_at) >= range.from && new Date(created_at) <= range.to).length;
  if (!added) return { description: `None new ${periodInWords(period)}` };
  return { change: { text: `${added} new`, isGood: true }, description: periodInWords(period) };
}

// The new leads of the period against the days before it
function describeNewLeads(leadCounts, { period, range }, now) {
  const daysBefore = getDaysBefore(range, now);
  if (!leadCounts || !daysBefore) return { description: range ? `Added ${periodInWords(period)}` : "All leads so far" };
  const before = leadCounts.new_leads_before;
  const description = `${before} (${formatShortDays(daysBefore)})`;
  const percent = getChangePercent(leadCounts.new_leads, before);
  if (!percent) return { description };
  return {
    change: { text: `${Math.abs(percent)}%`, isGood: percent > 0, direction: percent > 0 ? "up" : "down" },
    description: `from ${description}`,
  };
}

// The follow-ups that are late now: how many of them became late in the period
function describeLate(leadCounts, { period, range }) {
  if (!leadCounts) return { description: "Open leads with a late step" };
  if (leadCounts.overdue === 0) return { change: { text: "None late", isGood: true } };
  if (!range) return { description: "Open leads with a late step" };
  if (leadCounts.newly_overdue === 0) return { description: `None new ${periodInWords(period)}` };
  return { change: { text: `${leadCounts.newly_overdue} new`, isGood: false }, description: periodInWords(period) };
}

// The own open tasks: how many of them are late
function describeOpenTasks(tasks, today) {
  const late = tasks?.filter((task) => task.eta_date && task.eta_date < today).length;
  return late ? { change: { text: `${late} late`, isGood: false } } : { description: "Given to you" };
}

const MAX_CARDS = 4;
// The names of the number cards for a role: the first four whose pages it may open. can: from usePermission
export function chooseNumberCards(can) {
  return [
    can("team.read") && "teamMembers",
    can("clients.read") && "clients",
    can("leads.read") && "newLeads",
    can("leads.read") && "lateFollowUps",
    can("tasks.read") && "openTasks",
    can("tasks.read") && "dueToday",
    can("tasks.read") && "toReview",
    can("productionPlans.read") && can("shoots.read") && "shoots",
  ].filter(Boolean).slice(0, MAX_CARDS);
}

// Every number card the Dashboard can show, by its name in chooseNumberCards. chosen: { period, range } from
// usePeriod. People and late work are counted as they are now, and the text beside them is about the period
export function buildDashboardNumbers({ clients, teamMembers, leadCounts, tasks, plans }, memberId, chosen, now = new Date()) {
  const ownTasks = tasks?.filter((task) => isAssigned(task, memberId));
  const today = toIsoDay(now);
  const activeClients = clients?.filter((client) => client.is_active);

  return {
    teamMembers: card(
      "team-members", Users, "Team members", "Now",
      teamMembers?.length, describeAdded(teamMembers, chosen, "On the team now"), TEAM_PATH,
    ),
    clients: card(
      "clients", Building2, "Active clients", "Now",
      activeClients?.length, describeAdded(activeClients, chosen, "Marked active"), CLIENTS_PATH,
    ),
    newLeads: card(
      "new-leads", UserPlus, "New leads", getPeriodNote(chosen),
      leadCounts?.new_leads, describeNewLeads(leadCounts, chosen, now), LEADS_PATH,
    ),
    lateFollowUps: card(
      "late-follow-ups", CalendarClock, "Late follow-ups", "Now",
      leadCounts?.overdue, describeLate(leadCounts, chosen), FOLLOW_UPS_PATH,
    ),
    openTasks: card(
      "open-tasks", ListTodo, "Open tasks", "Now",
      ownTasks?.length, describeOpenTasks(ownTasks, today), TASKS_PATH,
    ),
    dueToday: card(
      "due-today", Sun, "Due today", "Today",
      ownTasks?.filter((task) => task.eta_date === today).length, { description: "Your tasks" }, TASKS_PATH,
    ),
    toReview: card(
      "to-review", ClipboardCheck, "To review", "Now",
      tasks?.filter((task) => isReviewer(task, memberId)).length, { description: "Tasks that wait for you" }, buildWaitingTasksPath("reviews"),
    ),
    shoots: card(
      "next-shoots", Camera, "Next shoots", `${NEXT_SHOOTS_DAYS} days`,
      plans && getNextShoots(plans, now).length, { description: "Production plans" }, SHOOTS_PATH,
    ),
  };
}
