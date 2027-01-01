import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { istDateString } from "@/utils/leads/istDate";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { isPostLate } from "@/utils/posts/isPostLate";
import { toIsoDay } from "@/utils/shared/isoDay";
import { getToday, isTaskOverdue } from "@/utils/tasks/taskDue";

// The parts that the number of a card is made of, the most urgent first. Every card uses the same words and colours.
// color: a name of STAT_CARD_COLORS

const toPart = (label, value, color) => ({ label, value, color });

// Overdue: its date has passed. Upcoming: after today
const toOverdue = (count) => toPart("overdue", count, "destructive");
const toDueToday = (count) => toPart("due today", count, "warning");
const toUpcoming = (count) => toPart("upcoming", count, "primary");

// The posts planned for a month, or for some days of it
export function getPostParts(posts, now) {
  const open = posts.filter((post) => post.status !== "posted");
  const notOverdue = open.filter((post) => !isPostLate(post, now));
  const today = notOverdue.filter((post) => post.to_be_posted_date === toIsoDay(now));
  return [
    toOverdue(open.length - notOverdue.length),
    toDueToday(today.length),
    toUpcoming(notOverdue.length - today.length),
    toPart("posted", posts.length - open.length, "success"),
  ];
}

// Open tasks by when they are due. Those without a date are upcoming
export function getTaskParts(tasks, now) {
  const notOverdue = tasks.filter((task) => !isTaskOverdue(task, now));
  const today = notOverdue.filter((task) => task.eta_date === getToday(now));
  return [
    toOverdue(tasks.length - notOverdue.length),
    toDueToday(today.length),
    toUpcoming(notOverdue.length - today.length),
  ];
}

// The next step of each lead. followUps: the work of today, as the Follow-ups page shows it. It has no days after today,
// so those are read from the leads
export function getFollowUpParts(followUps, leads, now) {
  const isUpcoming = (lead) => istDateString(new Date(lead.next_follow_up_at)) > istDateString(now);
  const upcoming = leads.filter((lead) => isOpenStage(lead.stage) && lead.next_follow_up_at && isUpcoming(lead));
  return [toOverdue(followUps.overdue.length), toDueToday(followUps.due_today.length), toUpcoming(upcoming.length)];
}

// The shoots of the next days: is all of their content approved?
export function getShootParts(plans, now) {
  const shoots = getNextShoots(plans, now);
  const ready = shoots.filter((plan) => plan.contents.every(isReadyToShoot));
  return [
    toPart("to approve", shoots.length - ready.length, "warning"),
    toPart("approved", ready.length, "success"),
  ];
}
