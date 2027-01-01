import { differenceInCalendarDays, format, startOfDay, subDays } from "date-fns";

import { TREND_DAYS } from "@/constants/dashboard/dashboard";
import { CLOSED_STAGES } from "@/constants/leads/leadStages";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { formatShortDays } from "@/utils/dashboard/numbersPeriod";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { isTaskOverdue } from "@/utils/tasks/taskDue";
import { toIsoDay } from "@/utils/shared/isoDay";

const PART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const QUIET_COLOR = "var(--track)";
// The same red in three strengths: the later, the stronger
const LATE_COLORS = [35, 65, 100].map((percent) => `color-mix(in srgb, var(--destructive) ${percent}%, var(--card))`);

const toPart = (label, value, color) => ({ key: label, label, value, color });

// How often each word comes, the most frequent first. More than four words are the first three and "Other"
export function countWords(words) {
  const counts = [...new Set(words)]
    .map((word) => ({ word, count: words.filter((other) => other === word).length }))
    .toSorted((a, b) => b.count - a.count || a.word.localeCompare(b.word));
  const toParts = (list) => list.map(({ word, count }, index) => toPart(word, count, PART_COLORS[index]));
  if (counts.length <= PART_COLORS.length) return toParts(counts);

  const others = counts.slice(3).reduce((total, { count }) => total + count, 0);
  return [...toParts(counts.slice(0, 3)), toPart("Other", others, QUIET_COLOR)];
}

// The leads added on each of the 30 days until the end of the period, or until today when it still runs
export function getLeadsPerDay(leads, range, now) {
  const to = range && range.to < now ? range.to : now;
  const from = startOfDay(subDays(to, TREND_DAYS - 1));
  const addedDays = leads.map((lead) => toIsoDay(new Date(lead.created_at)));

  const points = Array.from({ length: TREND_DAYS }, (_, index) => subDays(to, TREND_DAYS - 1 - index)).map((day) => ({
    label: format(day, "MMM d"),
    value: addedDays.filter((added) => added === toIsoDay(day)).length,
  }));
  return { caption: `Per day, ${formatShortDays({ from, to })}`, points };
}

// The open leads with a late step, by how many days it is late. The server counts the same ones for the number
export function getLateParts(leads, now) {
  const daysLate = leads
    .filter((lead) => !CLOSED_STAGES.includes(lead.stage) && lead.next_follow_up_at && new Date(lead.next_follow_up_at) < now)
    .map((lead) => differenceInCalendarDays(now, new Date(lead.next_follow_up_at)));
  return [
    toPart("Up to 3 days", daysLate.filter((days) => days <= 3).length, LATE_COLORS[0]),
    toPart("4 to 7 days", daysLate.filter((days) => days > 3 && days <= 7).length, LATE_COLORS[1]),
    toPart("Longer", daysLate.filter((days) => days > 7).length, LATE_COLORS[2]),
  ];
}

function getReviewParts(tasks, today, now) {
  const late = tasks.filter((task) => isTaskOverdue(task, now));
  const dueToday = tasks.filter((task) => !late.includes(task) && task.eta_date === today);
  return [
    toPart("Late", late.length, "var(--destructive)"),
    toPart("Due today", dueToday.length, "var(--warning)"),
    toPart("Later", tasks.length - late.length - dueToday.length, "var(--chart-1)"),
  ];
}

// The picture of each number card, by the same names as buildDashboardNumbers: { parts } for a bar, or { trend } for a
// line. The parts add up to what the card counts. A list that did not load is undefined, and so is its picture.
// leads: only those that the numbers count. range: from usePeriod
export function buildNumberPictures({ clients, teamMembers, leads, tasks, plans }, memberId, range, now = new Date()) {
  const today = toIsoDay(now);
  const ownTasks = tasks?.filter((task) => isAssigned(task, memberId));
  const dueToday = ownTasks?.filter((task) => task.eta_date === today);
  const shoots = plans && getNextShoots(plans, now);
  const readyShoots = shoots?.filter((plan) => plan.contents.every(isReadyToShoot)).length;
  const activeClients = clients?.filter((client) => client.is_active).length;

  return {
    teamMembers: teamMembers && { parts: countWords(teamMembers.map((member) => member.role?.name ?? "No role")) },
    clients: clients && {
      parts: [
        toPart("Active", activeClients, "var(--chart-1)"),
        toPart("Inactive", clients.length - activeClients, QUIET_COLOR),
      ],
    },
    newLeads: leads && { trend: getLeadsPerDay(leads, range, now) },
    lateFollowUps: leads && { parts: getLateParts(leads, now) },
    openTasks: ownTasks && { parts: countWords(ownTasks.map((task) => TASK_STATUS_LABELS[task.status])) },
    dueToday: dueToday && {
      parts: TASK_PRIORITIES.toReversed().map((priority, index) =>
        toPart(TASK_PRIORITY_LABELS[priority], dueToday.filter((task) => task.priority === priority).length, PART_COLORS[index]),
      ),
    },
    toReview: tasks && { parts: getReviewParts(tasks.filter((task) => isReviewer(task, memberId)), today, now) },
    shoots: shoots && {
      parts: [
        toPart("Approved", readyShoots, "var(--success)"),
        toPart("Not approved yet", shoots.length - readyShoots, "var(--warning)"),
      ],
    },
  };
}
