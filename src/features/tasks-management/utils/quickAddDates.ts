import { MONTH_PREFIXES, MONTH_WORDS, QUICK_ADD_DEFAULT_TIME, WEEKDAY_PREFIXES, WEEKDAY_WORDS } from "@/features/tasks-management/constants/quickAdd";
import type { ExtractedDue } from "@/features/tasks-management/types/quickAdd";
import type { Result } from "@/shared/types/result";
import { addDays, istDate, weekStart } from "@/features/tasks-management/utils/taskFilters";

const LEAD = String.raw`(?:(?:due|on|by|at)\s+)?`;
const WEEKDAY = new RegExp(String.raw`\b${LEAD}(next\s+)?(${WEEKDAY_WORDS})\b`, "i");
const RELATIVE_DAY = new RegExp(String.raw`\b${LEAD}(today|tomorrow|tmrw|tmr)\b`, "i");
const IN_N = new RegExp(String.raw`\b${LEAD}in\s+(\d+)\s*(d|days?|w|weeks?)\b`, "i");
const ISO = new RegExp(String.raw`\b${LEAD}(\d{4}-\d{2}-\d{2})\b`);
const DAY_MONTH = new RegExp(String.raw`\b${LEAD}(\d{1,2})(?:st|nd|rd|th)?\s+(${MONTH_WORDS})\b`, "i");
const MONTH_DAY = new RegExp(String.raw`\b${LEAD}(${MONTH_WORDS})\s+(\d{1,2})(?:st|nd|rd|th)?\b`, "i");
const CLOCK_12 = new RegExp(String.raw`\b${LEAD}(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b`, "i");
const CLOCK_24 = new RegExp(String.raw`\b${LEAD}([01]?\d|2[0-3]):([0-5]\d)\b`);
const NOON = new RegExp(String.raw`\b${LEAD}noon\b`, "i");

const dayOfWeek = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
const isRealDate = (date: string) => new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
const pad = (value: number) => String(value).padStart(2, "0");

/** The next such weekday after today; "next" skips to the following week when it would still be this week. */
function weekdayDate(target: number, isNext: boolean, today: string): string {
  const plain = addDays(today, ((target - dayOfWeek(today) + 7) % 7) || 7);
  return isNext && plain <= addDays(weekStart(today), 6) ? addDays(plain, 7) : plain;
}

/** A day and month with no year means the next time it comes round. */
function monthDayDate(day: number, month: number, today: string): string | null {
  const year = Number(today.slice(0, 4));
  const thisYear = `${year}-${pad(month)}-${pad(day)}`;
  const date = thisYear >= today ? thisYear : `${year + 1}-${pad(month)}-${pad(day)}`;
  return isRealDate(date) ? date : null;
}

function cut(text: string, match: RegExpMatchArray): string {
  return `${text.slice(0, match.index)} ${text.slice((match.index ?? 0) + match[0].length)}`;
}

function findDate(text: string, today: string): { match: RegExpMatchArray; date: string | null } | null {
  let match = text.match(ISO);
  if (match) return { match, date: isRealDate(match[1]) ? match[1] : null };
  match = text.match(RELATIVE_DAY);
  if (match) return { match, date: addDays(today, match[1].toLowerCase() === "today" ? 0 : 1) };
  match = text.match(IN_N);
  if (match) return { match, date: addDays(today, Number(match[1]) * (match[2][0].toLowerCase() === "w" ? 7 : 1)) };
  match = text.match(DAY_MONTH);
  if (match) return { match, date: monthDayDate(Number(match[1]), MONTH_PREFIXES.indexOf(match[2].slice(0, 3).toLowerCase()) + 1, today) };
  match = text.match(MONTH_DAY);
  if (match) return { match, date: monthDayDate(Number(match[2]), MONTH_PREFIXES.indexOf(match[1].slice(0, 3).toLowerCase()) + 1, today) };
  match = text.match(WEEKDAY);
  if (match) return { match, date: weekdayDate(WEEKDAY_PREFIXES.indexOf(match[2].slice(0, 3).toLowerCase()), Boolean(match[1]), today) };
  return null;
}

function findTime(text: string): { match: RegExpMatchArray; time: string } | null {
  const noon = text.match(NOON);
  if (noon) return { match: noon, time: "12:00 PM" };
  const twelve = text.match(CLOCK_12);
  if (twelve && Number(twelve[1]) >= 1 && Number(twelve[1]) <= 12 && Number(twelve[2] ?? 0) < 60) {
    return { match: twelve, time: `${Number(twelve[1])}:${twelve[2] ?? "00"} ${twelve[3].toUpperCase()}` };
  }
  const twentyFour = text.match(CLOCK_24);
  if (!twentyFour) return null;
  const hour = Number(twentyFour[1]);
  return { match: twentyFour, time: `${hour % 12 || 12}:${twentyFour[2]} ${hour < 12 ? "AM" : "PM"}` };
}

/** Takes a date and a time out of the text. A time alone means today; a date alone means the end of that day. */
export function extractDue(text: string, now: Date): Result<ExtractedDue> {
  const today = istDate(now.getTime());
  let rest = text;
  let date: string | null = null;
  let time: string | null = null;

  const found = findDate(rest, today);
  if (found) {
    if (!found.date) return { ok: false, error: "That date does not exist." };
    date = found.date;
    rest = cut(rest, found.match);
  }
  const clock = findTime(rest);
  if (clock) {
    time = clock.time;
    rest = cut(rest, clock.match);
  }
  if (date && !time) time = QUICK_ADD_DEFAULT_TIME;
  if (time && !date) date = today;
  return { ok: true, value: { rest, date, time } };
}
