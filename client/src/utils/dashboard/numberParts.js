import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { istDateString } from "@/utils/leads/istDate";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { isPostLate } from "@/utils/posts/isPostLate";
import { toIsoDay } from "@/utils/shared/isoDay";
import { getToday, isTaskOverdue } from "@/utils/tasks/taskDue";

// The parts of the bar in each number card of the Dashboard. A colour means the same in every card:
// green is done, teal goes on as planned, amber is for today or waits for someone, red is late, and grey is the rest
const DONE = "var(--success)";
const PLANNED = "var(--chart-1)";
const WAITING = "var(--warning)";
const LATE = "var(--destructive)";
const REST = "var(--track)";

const toPart = (label, value, color) => ({ key: label, label, value, color });

// The posts planned for a month
export function getPostParts(posts, now) {
  const open = posts.filter((post) => post.status !== "posted");
  const notLate = open.filter((post) => !isPostLate(post, now));
  const today = notLate.filter((post) => post.to_be_posted_date === toIsoDay(now));
  return [
    toPart("Posted", posts.length - open.length, DONE),
    toPart("Late", open.length - notLate.length, LATE),
    toPart("Today", today.length, WAITING),
    toPart("Later", notLate.length - today.length, PLANNED),
  ];
}

// Open tasks by when they are due
export function getTaskParts(tasks, now) {
  const withDate = tasks.filter((task) => task.eta_date);
  const notLate = withDate.filter((task) => !isTaskOverdue(task, now));
  const today = notLate.filter((task) => task.eta_date === getToday(now));
  return [
    toPart("Late", withDate.length - notLate.length, LATE),
    toPart("Today", today.length, WAITING),
    toPart("Later", notLate.length - today.length, PLANNED),
    toPart("No date", tasks.length - withDate.length, REST),
  ];
}

// The next step of each lead. followUps: the work of today, as the Follow-ups page shows it. It has no later days,
// so those are read from the leads
export function getFollowUpParts(followUps, leads, now) {
  const isLater = (lead) => istDateString(new Date(lead.next_follow_up_at)) > istDateString(now);
  const later = leads.filter((lead) => isOpenStage(lead.stage) && lead.next_follow_up_at && isLater(lead));
  return [
    toPart("Late", followUps.overdue.length, LATE),
    toPart("Today", followUps.due_today.length, WAITING),
    toPart("Later", later.length, PLANNED),
  ];
}

// The shoots of the next days: is all of their content approved?
export function getShootParts(plans, now) {
  const shoots = getNextShoots(plans, now);
  const ready = shoots.filter((plan) => plan.contents.every(isReadyToShoot));
  return [
    toPart("Approved", ready.length, DONE),
    toPart("Not approved yet", shoots.length - ready.length, WAITING),
  ];
}

export function getClientParts(clients) {
  const active = clients.filter((client) => client.is_active);
  return [toPart("Active", active.length, PLANNED), toPart("Inactive", clients.length - active.length, REST)];
}
