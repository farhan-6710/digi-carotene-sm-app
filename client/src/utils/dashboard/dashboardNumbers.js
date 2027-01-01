import { Building2, CalendarClock, CalendarDays, Camera, ClipboardCheck, ListTodo, UserPlus } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { ALL_TASKS_PATH, buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { getLeadsPerDay } from "@/utils/dashboard/leadsPerDay";
import { getPostWeeks, getTaskPriorityColumns } from "@/utils/dashboard/numberGroups";
import {
  getClientParts, getFollowUpParts, getOverdueTaskParts, getPostParts, getShootParts, getTaskParts,
} from "@/utils/dashboard/numberParts";
import { describeLeadsLine, getNewLeadsChange, getPeriodNote } from "@/utils/dashboard/numbersPeriod";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";

const MAX_CARDS = 4;

// The names of the number cards for a role: the first four whose pages it may open, the work of the whole agency first.
// In this order no two cards beside each other have the same kind of picture. can, getScope: from usePermission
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

// A card whose number is the sum of its parts, with the overdue ones beside it in red. graph: its picture, see NumberPicture.
// A list that did not load is undefined, and so are its parts: the card then shows "—", never 0
function partsCard(card, parts, description, graph) {
  if (!parts) return { ...card, value: "—" };
  const overdue = parts.find((part) => part.label === "Overdue")?.value;
  return {
    ...card,
    value: String(parts.reduce((sum, part) => sum + part.value, 0)),
    change: overdue ? { text: `${overdue} overdue`, isGood: false } : undefined,
    description,
    graph,
  };
}

// Open tasks by when they are due. When all are overdue that would be one red block, so it shows for how long instead
function tasksCard(card, tasks, now) {
  const parts = tasks && getTaskParts(tasks, now);
  const isAllOverdue = tasks?.length > 0 && parts[0].value === tasks.length;
  if (!isAllOverdue) return partsCard(card, parts, parts && `${parts[1].value} due today`, { bar: parts });
  const ages = getOverdueTaskParts(tasks, now);
  return partsCard(card, parts, `${ages[0].value} for more than a week`, { bar: ages });
}

// The tasks that are not done yet, as "Open" on the page of all tasks counts them
const getOpenTasks = (tasks) => tasks?.filter((task) => task.status !== "done" && task.status !== "cancelled");

// Every number card the Dashboard can show, by its name in chooseNumberCards: a number, one line of words and a graph.
// chosen: { period, range } from usePeriod, only for the new leads. The rest is about now, or about this month
export function buildDashboardNumbers(data, memberId, chosen, now = new Date()) {
  const { posts, allTasks, myTasks, leadCounts, leads, followUps, plans, clients } = data;
  const reviews = myTasks?.filter((task) => isReviewer(task, memberId));
  // My tasks also lists those to review, and not those that this person only follows
  const ownTasks = myTasks?.filter((task) => isAssigned(task, memberId) || isReviewer(task, memberId));
  const postParts = posts && getPostParts(posts, now);
  const leadsPerDay = leads && getLeadsPerDay(leads, chosen.range, now);
  const followUpParts = followUps && leads && getFollowUpParts(followUps, leads, now);
  const shootParts = plans && getShootParts(plans, now);
  const clientParts = clients && getClientParts(clients);

  return {
    posts: partsCard(
      { id: "posts", icon: CalendarDays, label: "Posts", note: "This month", href: POSTS_PATH },
      postParts, `${postParts?.[0].value} posted`, { columns: posts && getPostWeeks(posts, now) },
    ),
    allTasks: tasksCard(
      { id: "all-tasks", icon: ListTodo, label: "Open tasks", note: "Now", href: ALL_TASKS_PATH }, getOpenTasks(allTasks), now,
    ),
    myTasks: tasksCard({ id: "my-tasks", icon: ListTodo, label: "My open tasks", note: "Now", href: TASKS_PATH }, ownTasks, now),
    newLeads: {
      id: "new-leads", icon: UserPlus, label: "New leads", note: getPeriodNote(chosen), href: LEADS_PATH,
      value: String(leadCounts?.new_leads ?? "—"),
      change: getNewLeadsChange(leadCounts, chosen, now),
      description: leadsPerDay && describeLeadsLine(leadsPerDay, chosen, now),
      graph: leadsPerDay && { trend: leadsPerDay },
    },
    // Its rows already say how many are overdue
    followUps: {
      ...partsCard(
        { id: "follow-ups", icon: CalendarClock, label: "Follow-ups", note: "Now", href: FOLLOW_UPS_PATH },
        followUpParts, undefined, { rows: followUpParts },
      ),
      change: undefined,
    },
    toReview: partsCard(
      { id: "to-review", icon: ClipboardCheck, label: "To review", note: "Now", href: buildWaitingTasksPath("reviews") },
      reviews && getTaskParts(reviews, now), "By priority", { columns: reviews && getTaskPriorityColumns(reviews, now) },
    ),
    shoots: partsCard(
      { id: "next-shoots", icon: Camera, label: "Next shoots", note: `${NEXT_SHOOTS_DAYS} days`, href: SHOOTS_PATH },
      shootParts, undefined, { rows: shootParts },
    ),
    // The Clients page opens with the active ones, so they are the number
    clients: {
      ...partsCard(
        { id: "clients", icon: Building2, label: "Active clients", note: "Now", href: CLIENTS_PATH },
        clientParts, `${clientParts?.[1].value} inactive`, { bar: clientParts },
      ),
      value: String(clientParts?.[0].value ?? "—"),
    },
  };
}
