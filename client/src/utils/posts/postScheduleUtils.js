import { format } from "date-fns";

import { isValidPostTime, normalizePostTime } from "@/utils/posts/postTimeUtils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

export function formatPostScheduleLabel(year, month, date, time) {
  const dateLabel = format(new Date(year, month - 1, date), "MMMM do yyyy");
  const trimmedTime = time.trim();
  return trimmedTime ? `${dateLabel} · ${keepTimeTogether(trimmedTime)}` : dateLabel;
}

function parsePostDate(dateValue) {
  if (!dateValue) {
    return null;
  }

  const [year, month, day] = dateValue.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return { year, month, day };
}

function toPostDateString(year, month, day) {
  return format(new Date(year, month - 1, day), "yyyy-MM-dd");
}

export function formatOptionalPostScheduleLabel(year, month, day, time) {
  if (!year || !month || !day || !time?.trim()) {
    return "Not set";
  }

  return formatPostScheduleLabel(year, month, day, time);
}

export function toPostDateTimeValue(dateValue, timeValue) {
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

export function toDateAndTime(value) {
  if (!value?.time.trim() || !isValidPostTime(value.time)) {
    return null;
  }

  return {
    date: toPostDateString(value.year, value.month, value.day),
    time: normalizePostTime(value.time),
  };
}
