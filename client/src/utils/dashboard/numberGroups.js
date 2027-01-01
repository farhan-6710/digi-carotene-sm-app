import { getDaysInMonth } from "date-fns";

import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { getPostParts, getTaskParts } from "@/utils/dashboard/numberParts";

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
