import type { PostFormValues } from "@/features/posts-management/types/postForm";
import { buildAddFormValues } from "@/features/posts-management/utils/postFormUtils";

/** Fresh form for a day, optionally on a preselected project. */
export function seedValuesFromDate(
  date: Date,
  project?: { projectId: string; projectName: string } | null,
): PostFormValues {
  return {
    ...buildAddFormValues(date.getFullYear(), date.getMonth() + 1, date.getDate()),
    projectId: project?.projectId ?? "",
    projectName: project?.projectName ?? "",
  };
}

/** Same post moved to the next day (keeps the time; clears the posted date). */
export function bumpScheduleDay(values: PostFormValues): PostFormValues {
  const schedule = values.toBePostedOn;
  if (!schedule) return seedValuesFromDate(new Date());

  const next = new Date(schedule.year, schedule.month - 1, schedule.day);
  next.setDate(next.getDate() + 1);
  return {
    ...values,
    toBePostedOn: { year: next.getFullYear(), month: next.getMonth() + 1, day: next.getDate(), time: schedule.time },
    postedOn: null,
  };
}

/** A draft can be saved once it has a project and a full schedule date and time. */
export function isDraftReady(values: PostFormValues): boolean {
  const schedule = values.toBePostedOn;
  return Boolean(values.projectId.trim() && schedule?.time.trim() && schedule.day && schedule.month && schedule.year);
}
