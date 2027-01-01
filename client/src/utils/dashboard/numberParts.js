import { PART_COLORS } from "@/constants/dashboard/dashboard";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { istDateString } from "@/utils/leads/istDate";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { isPostLate } from "@/utils/posts/isPostLate";
import { toIsoDay } from "@/utils/shared/isoDay";
import { getToday, isTaskOverdue } from "@/utils/tasks/taskDue";

// The parts that the number of a card is made of. Every card uses the same words and colours for them

const toPart = (label, value, color) => ({ label, value, color });

// Overdue: its date has passed. Upcoming: after today
const toOverdue = (count) => toPart("Overdue", count, PART_COLORS.overdue);
const toDueToday = (count) => toPart("Due today", count, PART_COLORS.today);
const toUpcoming = (count) => toPart("Upcoming", count, PART_COLORS.planned);

// The posts planned for a month, or for some days of it
export function getPostParts(posts, now) {
  const open = posts.filter((post) => post.status !== "posted");
  const notOverdue = open.filter((post) => !isPostLate(post, now));
  const today = notOverdue.filter((post) => post.to_be_posted_date === toIsoDay(now));
  return [
    toPart("Posted", posts.length - open.length, PART_COLORS.done),
    toOverdue(open.length - notOverdue.length),
    toDueToday(today.length),
    toUpcoming(notOverdue.length - today.length),
  ];
}

// Open tasks by when they are due
export function getTaskParts(tasks, now) {
  const withDate = tasks.filter((task) => task.eta_date);
  const notOverdue = withDate.filter((task) => !isTaskOverdue(task, now));
  const today = notOverdue.filter((task) => task.eta_date === getToday(now));
  return [
    toOverdue(withDate.length - notOverdue.length),
    toDueToday(today.length),
    toUpcoming(notOverdue.length - today.length),
    toPart("No date", tasks.length - withDate.length, PART_COLORS.noDate),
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
    toPart("Inactive", clients.length - active.length, PART_COLORS.noDate),
  ];
}
