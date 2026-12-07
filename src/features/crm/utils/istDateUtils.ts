import { BUSINESS_TIMEZONE } from "@/features/crm/constants/leadOutcomes";
import type { IstDateTime } from "@/features/crm/types/timelineTypes";

const IST_OFFSET_MS = 330 * 60_000;

const dateFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: BUSINESS_TIMEZONE });
const dateTimeLabel = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
const dateLabel = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

function splitDate(date: string): [number, number, number] {
  const [y, m, d] = date.split("-").map(Number);
  return [y, m, d];
}

/** Today's (or `now`'s) calendar date in IST, "yyyy-MM-dd". */
export function istDateString(now: Date = new Date()): string {
  return dateFormatter.format(now);
}

export function addDaysToDate(date: string, days: number): string {
  const [y, m, d] = splitDate(date);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOfDate(date: string): number {
  const [y, m, d] = splitDate(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function to12hTime(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function parse12hTime(time: string): [number, number] | null {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  return [hour, Number(match[2])];
}

/** IST date + time → UTC instant. Missing time = 23:59 IST (same rule as the DB). */
export function istDueAt({ date, time }: IstDateTime): Date {
  const [y, m, d] = splitDate(date);
  const [hour, minute] = parse12hTime(time) ?? [23, 59];
  return new Date(Date.UTC(y, m - 1, d, hour, minute) - IST_OFFSET_MS);
}

/** UTC ISO → IST date + "h:mm AM". */
export function isoToIstDateTime(iso: string): IstDateTime {
  const shifted = new Date(new Date(iso).getTime() + IST_OFFSET_MS);
  return {
    date: shifted.toISOString().slice(0, 10),
    time: to12hTime(shifted.getUTCHours(), shifted.getUTCMinutes()),
  };
}

/** Current IST time as stored on activities ("h:mm AM"). */
export function istNow(): IstDateTime {
  return isoToIstDateTime(new Date().toISOString());
}

export function formatIstDateTime(iso: string | null | undefined): string {
  return iso ? dateTimeLabel.format(new Date(iso)) : "—";
}

export function formatIstDate(iso: string | null | undefined): string {
  return iso ? dateLabel.format(new Date(iso)) : "—";
}

export function formatIstValue(value: IstDateTime): string {
  return formatIstDateTime(istDueAt(value).toISOString());
}

/** End of today in IST (23:59:59) as a UTC ISO string. */
export function istEndOfTodayIso(): string {
  return new Date(istDueAt({ date: istDateString(), time: "" }).getTime() + 59_000).toISOString();
}
