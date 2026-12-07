import { format } from "date-fns";

import { isValidPostTime, normalizePostTime } from "@/features/posts-management/utils/postTimeUtils";
import type { PostDateTimeValue } from "@/features/posts-management/types/types";

export function formatPostScheduleLabel(
  year: number,
  month: number,
  date: number,
  time: string,
): string {
  const dateLabel = format(new Date(year, month - 1, date), "MMMM do yyyy");
  const trimmedTime = time.trim();
  return trimmedTime ? `${dateLabel} · ${trimmedTime}` : dateLabel;
}

export function parsePostDate(
  dateValue: string | null | undefined,
): { year: number; month: number; day: number } | null {
  if (!dateValue) {
    return null;
  }

  const [year, month, day] = dateValue.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return { year, month, day };
}

export function toPostDateString(
  year: number,
  month: number,
  day: number,
): string {
  return format(new Date(year, month - 1, day), "yyyy-MM-dd");
}

export function formatOptionalPostScheduleLabel(
  year: number | null,
  month: number | null,
  day: number | null,
  time: string | null,
): string {
  if (!year || !month || !day || !time?.trim()) {
    return "Not set";
  }

  return formatPostScheduleLabel(year, month, day, time);
}


export function toPostDateTimeValue(
  dateValue: string | null | undefined,
  timeValue: string | null | undefined,
): PostDateTimeValue | null {
  const dateParts = parsePostDate(dateValue);
  const time = timeValue?.trim();

  if (!dateParts || !time || !isValidPostTime(time)) {
    return null;
  }

  return {
    year: dateParts.year,
    month: dateParts.month,
    day: dateParts.day,
    time: normalizePostTime(time),
  };
}

export function toRepositoryDateTime(
  value: PostDateTimeValue | null,
): { date: string; time: string } | null {
  if (!value?.time.trim() || !isValidPostTime(value.time)) {
    return null;
  }

  return {
    date: toPostDateString(value.year, value.month, value.day),
    time: normalizePostTime(value.time),
  };
}
