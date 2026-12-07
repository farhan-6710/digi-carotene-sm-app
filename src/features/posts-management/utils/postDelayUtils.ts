import type { DelayInfo } from "@/features/posts-management/types/postCalendarSlots";

export function parseDateTime(dateStr: string, timeStr: string): Date | null {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return null;

  const timeMatch = timeStr.trim().match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!timeMatch) return null;

  let hours = parseInt(timeMatch[1], 10);
  const minutes = parseInt(timeMatch[2], 10);
  const period = timeMatch[3].toUpperCase();

  if (period === "PM" && hours < 12) {
    hours += 12;
  } else if (period === "AM" && hours === 12) {
    hours = 0;
  }

  return new Date(year, month - 1, day, hours, minutes);
}

export function calculateDelay(
  toBePostedDate: string,
  toBePostedTime: string,
  postedDate: string | null,
  postedTime: string | null,
): DelayInfo {
  if (!postedDate || !postedTime) {
    return { isDelayed: false, hours: 0 };
  }

  const toBePostedDateTime = parseDateTime(toBePostedDate, toBePostedTime);
  const postedDateTime = parseDateTime(postedDate, postedTime);

  if (!toBePostedDateTime || !postedDateTime) {
    return { isDelayed: false, hours: 0 };
  }

  const diffMs = postedDateTime.getTime() - toBePostedDateTime.getTime();
  if (diffMs <= 0) {
    return { isDelayed: false, hours: 0 };
  }

  const diffHours = diffMs / (1000 * 60 * 60);
  return { isDelayed: true, hours: diffHours };
}
