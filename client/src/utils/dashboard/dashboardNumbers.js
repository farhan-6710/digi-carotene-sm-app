import { Building2, CalendarClock, CalendarDays, Camera, ClipboardCheck, ListTodo, UserPlus } from "lucide-react";

import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { ALL_TASKS_PATH, buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { getLeadsPerDay } from "@/utils/dashboard/leadsPerDay";
import { getClientParts, getFollowUpParts, getPostParts, getShootParts, getTaskParts } from "@/utils/dashboard/numberParts";
import { describeNewLeads, getPeriodNote, getPreviousMonthName } from "@/utils/dashboard/numbersPeriod";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { noNextStep } from "@/utils/follow-ups/followUps";

const MAX_CARDS = 4;

// The names of the number cards for a role: the first four whose pages it may open, the work of the whole agency first.
// can, getScope: from usePermission
export function chooseNumberCards(can, getScope) {
  return [
    can("posts.read") && "posts",
    getScope("tasks.read") === "all" && "allTasks",
    can("leads.read") && "newLeads",
    can("leads.read") && "followUps",
    can("tasks.read") && "myTasks",
    can("tasks.read") && "toReview",
    can("productionPlans.read") && can("shoots.read") && "shoots",
    can("clients.read") && "clients",
  ].filter(Boolean).slice(0, MAX_CARDS);
}

// A card with a bar. Its number is the sum of the parts, and what is late stands beside it in red.
// A list that did not load is undefined, and so are its parts: the card then shows "—", never 0
function partsCard(card, parts, description) {
  if (!parts) return { ...card, value: "—" };
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const late = parts.find((part) => part.label === "Late")?.value;
  return {
    ...card,
    value: String(total),
    change: late ? { text: `${late} late`, isGood: false } : undefined,
    description,
    parts,
  };
}

// The tasks that are not done yet, as "Open" on the page of all tasks counts them
const getOpenTasks = (tasks) => tasks?.filter((task) => task.status !== "done" && task.status !== "cancelled");

// How many open leads nobody has planned a next step for
function describeNextSteps(leads) {
  const count = leads ? noNextStep(leads).length : 0;
  if (count === 0) return "Next steps of open leads";
  return count === 1 ? "1 lead has no next step" : `${count} leads have no next step`;
}

// Every number card the Dashboard can show, by its name in chooseNumberCards. Each has `parts` for a bar, or `trend` for a
// line. chosen: { period, range } from usePeriod, only for the new leads. The rest is about now, or about this month
export function buildDashboardNumbers(data, memberId, chosen, now = new Date()) {
  const { posts, postsBefore, allTasks, myTasks, leadCounts, leads, followUps, plans, clients } = data;
  const openTasks = getOpenTasks(allTasks);
  const reviews = myTasks?.filter((task) => isReviewer(task, memberId));
  // My tasks also lists those to review, and not those that this person only follows
  const ownTasks = myTasks?.filter((task) => isAssigned(task, memberId) || isReviewer(task, memberId));
  const activeClients = clients?.filter((client) => client.is_active).length;

  return {
    posts: partsCard(
      { id: "posts", icon: CalendarDays, label: "Posts", note: "This month", href: POSTS_PATH },
      posts && getPostParts(posts, now),
      postsBefore && `${getPreviousMonthName(now)} had ${postsBefore.length}`,
    ),
    allTasks: partsCard(
      { id: "all-tasks", icon: ListTodo, label: "Open tasks", note: "Now", href: ALL_TASKS_PATH },
      openTasks && getTaskParts(openTasks, now),
      `${openTasks?.filter((task) => task.status === "in_review").length} in review`,
    ),
    newLeads: {
      id: "new-leads", icon: UserPlus, label: "New leads", note: getPeriodNote(chosen), href: LEADS_PATH,
      value: String(leadCounts?.new_leads ?? "—"),
      ...describeNewLeads(leadCounts, chosen, now),
      trend: leads && getLeadsPerDay(leads, chosen.range, now),
    },
    followUps: partsCard(
      { id: "follow-ups", icon: CalendarClock, label: "Follow-ups", note: "Now", href: FOLLOW_UPS_PATH },
      followUps && leads && getFollowUpParts(followUps, leads, now),
      describeNextSteps(leads),
    ),
    myTasks: partsCard(
      { id: "my-tasks", icon: ListTodo, label: "My open tasks", note: "Now", href: TASKS_PATH },
      ownTasks && getTaskParts(ownTasks, now),
      `${reviews?.length} to review`,
    ),
    toReview: partsCard(
      { id: "to-review", icon: ClipboardCheck, label: "To review", note: "Now", href: buildWaitingTasksPath("reviews") },
      reviews && getTaskParts(reviews, now),
      "Tasks that wait for you",
    ),
    shoots: partsCard(
      { id: "next-shoots", icon: Camera, label: "Next shoots", note: `${NEXT_SHOOTS_DAYS} days`, href: SHOOTS_PATH },
      plans && getShootParts(plans, now),
      "Is the content approved?",
    ),
    // The Clients page opens with the active ones, so they are the number
    clients: {
      ...partsCard(
        { id: "clients", icon: Building2, label: "Active clients", note: "Now", href: CLIENTS_PATH },
        clients && getClientParts(clients),
        `${clients?.length} in total`,
      ),
      value: String(activeClients ?? "—"),
    },
  };
}
