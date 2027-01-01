import { PART_COLORS } from "@/constants/dashboard/dashboard";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { istDateString } from "@/utils/leads/istDate";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { isPostLate } from "@/utils/posts/isPostLate";
import { getToday, isTaskOverdue } from "@/utils/tasks/taskDue";

// The parts that the number of a card is made of. Every card uses the same words and colours

const toPart = (label, value, color) => ({ label, value, color });

// Overdue: its date has passed. Upcoming: after today
const toOverdue = (count) => toPart("Overdue", count, PART_COLORS.overdue);
const toDueToday = (count) => toPart("Due today", count, PART_COLORS.today);
const toUpcoming = (count) => toPart("Upcoming", count, PART_COLORS.planned);

// The posts planned for a month, or for some days of it. One that is due later today is still upcoming
export function getPostParts(posts, now) {
  const open = posts.filter((post) => post.status !== "posted");
  const overdue = open.filter((post) => isPostLate(post, now));
  return [
    toPart("Posted", posts.length - open.length, PART_COLORS.done),
    toOverdue(overdue.length),
    toUpcoming(open.length - overdue.length),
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
    toPart("Approved", ready.length, PART_COLORS.done),
    toPart("To approve", shoots.length - ready.length, PART_COLORS.today),
  ];
}

export function getClientParts(clients) {
  const active = clients.filter((client) => client.is_active);
  return [
    toPart("Active", active.length, PART_COLORS.planned),
    toPart("Inactive", clients.length - active.length, PART_COLORS.inactive),
  ];
}
