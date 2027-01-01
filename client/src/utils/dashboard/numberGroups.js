import { getDaysInMonth } from "date-fns";

import { OVERDUE_COLORS } from "@/constants/dashboard/dashboard";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { getPostParts, getTaskParts } from "@/utils/dashboard/numberParts";
import { istDateString } from "@/utils/leads/istDate";
import { daysUntil } from "@/utils/tasks/taskDue";

const DAYS_OF_WEEK = 7;

// The posts of this month by week: a column for day 1 to 7, 8 to 14 and so on. The last one has the days that are left
export function getPostWeeks(posts, now) {
  const lastDay = getDaysInMonth(now);
  const firstDays = [1, 8, 15, 22, 29].filter((day) => day <= lastDay);

  return firstDays.map((from) => {
    const to = Math.min(from + DAYS_OF_WEEK - 1, lastDay);
    const ofWeek = posts.filter((post) => {
      const day = Number(post.to_be_posted_date.slice(8, 10));
      return day >= from && day <= to;
    });
    return { label: from === to ? `${from}` : `${from}–${to}`, shortLabel: from, parts: getPostParts(ofWeek, now) };
  });
}

// Tasks by priority, the highest first
export const getTaskPriorityColumns = (tasks, now) =>
  TASK_PRIORITIES.toReversed().map((priority) => ({
    label: TASK_PRIORITY_LABELS[priority],
    shortLabel: TASK_PRIORITY_LABELS[priority],
    parts: getTaskParts(tasks.filter((task) => task.priority === priority), now),
  }));

// Overdue work by how long it waits, the longest first, in a red that gets stronger. What became overdue today is in its
// first day. days: the day each thing was due, such as "2026-12-23"
export function getOverdueAges(days, now) {
  const ages = days.map((day) => Math.max(1, -daysUntil(day, now)));
  const countAges = (from, to) => ages.filter((age) => age >= from && age <= to).length;
  return [
    { label: "31+ days", value: countAges(31, Infinity), color: OVERDUE_COLORS.long },
    { label: "8–30 days", value: countAges(8, 30), color: OVERDUE_COLORS.medium },
    { label: "1–7 days", value: countAges(1, 7), color: OVERDUE_COLORS.short },
  ];
}

// The day in India of a follow-up
export const getFollowUpDay = (followUp) => istDateString(new Date(followUp.due_at));
