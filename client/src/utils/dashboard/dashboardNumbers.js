import { Building2, CalendarClock, CalendarDays, Camera, ClipboardCheck, ListTodo, UserPlus } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { ALL_TASKS_PATH, buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { getLeadsPerWeek } from "@/utils/dashboard/leadsPerWeek";
import { getClientParts, getFollowUpParts, getPostParts, getShootParts, getTaskParts } from "@/utils/dashboard/numberParts";
import { getNewLeadsChange, getPeriodNote } from "@/utils/dashboard/numbersPeriod";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";

const MAX_CARDS = 4;

// The names of the number cards for a role: the first four whose pages it may open, the work of the whole agency first.
// In this order most cards beside each other have different pictures. can, getScope: from usePermission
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

// A list that did not load is undefined, and so are its parts: the card then shows "—" without a graph, never 0

// "How many are there?": the number is the sum of the parts, and the graph shows each part. kind: see NumberPicture
function totalCard(card, kind, parts) {
  if (!parts) return { ...card, value: "—" };
  return { ...card, value: String(sumOf(parts)), graph: { [kind]: parts } };
}

// "How far are we?": "3 of 7 posted" with a bar. The first part is what is done. things: such as "posts", for an empty card
function progressCard(card, things, parts) {
  if (!parts) return { ...card, value: "—" };
  const [done] = parts;
  const total = sumOf(parts);
  const valueNote = total > 0 ? `of ${total} ${done.label.toLowerCase()}` : `${things} planned`;
  return { ...card, value: String(done.value), valueNote, graph: { progress: parts } };
}

// The tasks that are not done yet, as "Open" on the page of all tasks counts them
const getOpenTasks = (tasks) => tasks?.filter((task) => task.status !== "done" && task.status !== "cancelled");

// Every number card the Dashboard can show, by its name in chooseNumberCards: one question, one number and one graph.
// chosen: { period, range } from usePeriod, only for the new leads. The rest is about now, or about this month
export function buildDashboardNumbers(data, memberId, chosen, now = new Date()) {
  const { posts, allTasks, myTasks, leadCounts, leads, followUps, plans, clients } = data;
  const openTasks = getOpenTasks(allTasks);
  const reviews = myTasks?.filter((task) => isReviewer(task, memberId));
  // My tasks also lists those to review, and not those that this person only follows
  const ownTasks = myTasks?.filter((task) => isAssigned(task, memberId) || isReviewer(task, memberId));
  const clientParts = clients && getClientParts(clients);

  return {
    posts: progressCard(
      { id: "posts", icon: CalendarDays, label: "Posts", note: "This month", href: POSTS_PATH },
      "posts", posts && getPostParts(posts, now),
    ),
    allTasks: totalCard(
      { id: "all-tasks", icon: ListTodo, label: "Open tasks", note: "Now", href: ALL_TASKS_PATH },
      "donut", openTasks && getTaskParts(openTasks, now),
    ),
    myTasks: totalCard(
      { id: "my-tasks", icon: ListTodo, label: "My open tasks", note: "Now", href: TASKS_PATH },
      "donut", ownTasks && getTaskParts(ownTasks, now),
    ),
    newLeads: {
      id: "new-leads", icon: UserPlus, label: "New leads", note: getPeriodNote(chosen), href: LEADS_PATH,
      value: String(leadCounts?.new_leads ?? "—"),
      change: getNewLeadsChange(leadCounts, chosen, now),
      graph: leads && { weeks: getLeadsPerWeek(leads, chosen.range, now) },
    },
    followUps: totalCard(
      { id: "follow-ups", icon: CalendarClock, label: "Follow-ups", note: "Now", href: FOLLOW_UPS_PATH },
      "rows", followUps && leads && getFollowUpParts(followUps, leads, now),
    ),
    toReview: totalCard(
      { id: "to-review", icon: ClipboardCheck, label: "To review", note: "Now", href: buildWaitingTasksPath("reviews") },
      "rows", reviews && getTaskParts(reviews, now),
    ),
    shoots: progressCard(
      { id: "next-shoots", icon: Camera, label: "Next shoots", note: `${NEXT_SHOOTS_DAYS} days`, href: SHOOTS_PATH },
      "shoots", plans && getShootParts(plans, now),
    ),
    // The Clients page opens with the active ones, so they are the number
    clients: {
      ...totalCard(
        { id: "clients", icon: Building2, label: "Active clients", note: "Now", href: CLIENTS_PATH }, "donut", clientParts,
      ),
      value: String(clientParts?.[0].value ?? "—"),
    },
  };
}
