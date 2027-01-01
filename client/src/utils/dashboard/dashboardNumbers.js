import { Building2, CalendarClock, CalendarDays, Camera, ClipboardCheck, ListTodo, UserPlus } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { ALL_TASKS_PATH, buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { getFollowUpParts, getPostParts, getShootParts, getTaskParts } from "@/utils/dashboard/numberParts";
import { compareNewLeads, getPeriodNote } from "@/utils/dashboard/numbersPeriod";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";

const MAX_CARDS = 4;

// The names of the number cards for a role: the first four whose pages it may open, the work of the whole agency first.
// can, getScope: from usePermission
export function chooseNumberCards(can, getScope) {
  return [
    can("posts.read") && "posts",
    can("tasks.read") && (getScope("tasks.read") === "all" ? "allTasks" : "myTasks"),
    can("leads.read") && "newLeads",
    can("leads.read") && "followUps",
    can("tasks.read") && "toReview",
    can("productionPlans.read") && can("shoots.read") && "shoots",
    can("clients.read") && "clients",
  ].filter(Boolean).slice(0, MAX_CARDS);
}

const sumOf = (parts) => parts.reduce((sum, part) => sum + part.value, 0);

// The colour of a card is that of its most urgent part: red when something is overdue, amber when something is due today or
// waits for a yes, and else its quiet colour
export function getCardColor(parts, quietColor) {
  const has = (color) => parts.some((part) => part.color === color && part.value > 0);
  if (has("destructive")) return "destructive";
  return has("warning") ? "warning" : quietColor;
}

// A list that did not load is undefined, and so are its parts: then the card is grey with "—", never 0
const notLoaded = (card) => ({ ...card, value: "—", color: "neutral" });

// A card whose number is the sum of its parts, with a badge for each part. emptyText: the sentence when there is nothing
function partsCard(card, parts, emptyText, quietColor = "primary") {
  if (!parts) return notLoaded(card);
  const total = sumOf(parts);
  return {
    ...card,
    value: String(total),
    color: getCardColor(parts, quietColor),
    badges: parts.filter((part) => part.value > 0).map(({ label, value, color }) => ({ text: `${value} ${label}`, color })),
    description: total === 0 ? emptyText : undefined,
  };
}

// The same, but the number says how many are done: "3 of 7 posted". The done ones are the last part
function doneCard(card, parts, emptyText) {
  const total = parts ? sumOf(parts) : 0;
  const allCard = partsCard(card, parts, emptyText);
  if (total === 0) return allCard;
  const done = parts.at(-1);
  return { ...allCard, value: String(done.value), valueNote: `of ${total} ${done.label}` };
}

// Green when no task is open
const tasksCard = (card, tasks, now) =>
  partsCard(card, tasks && getTaskParts(tasks, now), "Nothing left to do", tasks?.length === 0 ? "success" : "primary");

// The tasks that are not done yet, as "Open" on the page of all tasks counts them
const getOpenTasks = (tasks) => tasks?.filter((task) => task.status !== "done" && task.status !== "cancelled");

// Every number card the Dashboard can show, by its name in chooseNumberCards: a number, a colour and badges.
// chosen: { period, range } from usePeriod, only for the new leads. The rest is about now, or about this month
export function buildDashboardNumbers(data, memberId, chosen, now = new Date()) {
  const { posts, allTasks, myTasks, leadCounts, leads, followUps, plans, clients } = data;
  const reviews = myTasks?.filter((task) => isReviewer(task, memberId));
  // My tasks also lists those to review, and not those that this person only follows
  const ownTasks = myTasks?.filter((task) => isAssigned(task, memberId) || isReviewer(task, memberId));
  const newLeads = { id: "new-leads", icon: UserPlus, label: "New leads", note: getPeriodNote(chosen), href: LEADS_PATH };
  const clientsCard = { id: "clients", icon: Building2, label: "Active clients", note: "Now", href: CLIENTS_PATH };
  const inactive = clients?.filter((client) => !client.is_active).length;

  return {
    posts: doneCard(
      { id: "posts", icon: CalendarDays, label: "Posts", note: "This month", href: POSTS_PATH },
      posts && getPostParts(posts, now), "No posts planned",
    ),
    allTasks: tasksCard(
      { id: "all-tasks", icon: ListTodo, label: "Open tasks", note: "Now", href: ALL_TASKS_PATH }, getOpenTasks(allTasks), now,
    ),
    myTasks: tasksCard({ id: "my-tasks", icon: ListTodo, label: "My open tasks", note: "Now", href: TASKS_PATH }, ownTasks, now),
    newLeads: leadCounts
      ? { ...newLeads, value: String(leadCounts.new_leads), color: "info", ...compareNewLeads(leadCounts, chosen, now) }
      : notLoaded(newLeads),
    followUps: partsCard(
      { id: "follow-ups", icon: CalendarClock, label: "Follow-ups", note: "Now", href: FOLLOW_UPS_PATH },
      followUps && leads && getFollowUpParts(followUps, leads, now), "No follow-ups planned",
    ),
    toReview: partsCard(
      { id: "to-review", icon: ClipboardCheck, label: "To review", note: "Now", href: buildWaitingTasksPath("reviews") },
      reviews && getTaskParts(reviews, now), "Nothing to review",
    ),
    shoots: doneCard(
      { id: "next-shoots", icon: Camera, label: "Next shoots", note: `${NEXT_SHOOTS_DAYS} days`, href: SHOOTS_PATH },
      plans && getShootParts(plans, now), "No shoots planned",
    ),
    // The Clients page opens with the active ones, so they are the number
    clients: clients
      ? { ...clientsCard, value: String(clients.length - inactive), color: "primary", description: `${inactive} inactive` }
      : notLoaded(clientsCard),
  };
}
