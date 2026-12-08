import { BUSINESS_TIMEZONE } from "@/features/crm/constants/leadOutcomes";
import type { LeadTimelineBlock, LeadTimelineDay, LeadTimelineEntry } from "@/features/crm/types/timelineTypes";
import { addDaysToDate, istDateString } from "@/features/crm/utils/istDateUtils";
import { formatIstDate } from "@/features/crm/utils/leadListFormatUtils";

const clockFormat = new Intl.DateTimeFormat("en-IN", { timeZone: BUSINESS_TIMEZONE, hour: "numeric", minute: "2-digit" });

/** "4:03 pm" in IST — the day itself is shown by the day heading. */
export function timelineClockLabel(iso: string): string {
  return clockFormat.format(new Date(iso));
}

function dayLabel(key: string, iso: string, now: Date): string {
  const today = istDateString(now);
  if (key === today) return "Today";
  if (key === addDaysToDate(today, -1)) return "Yesterday";
  if (key === addDaysToDate(today, 1)) return "Tomorrow";
  return formatIstDate(iso);
}

/** Back-to-back system rows (stage flips, field edits) fold into one block so they do not bury notes. */
function toBlocks(entries: LeadTimelineEntry[]): LeadTimelineBlock[] {
  return entries.reduce<LeadTimelineBlock[]>((blocks, entry) => {
    const last = blocks[blocks.length - 1];
    if (entry.group === "system" && last?.type === "system") {
      return [...blocks.slice(0, -1), { ...last, entries: [...last.entries, entry] }];
    }
    const block: LeadTimelineBlock =
      entry.group === "system" ? { type: "system", id: entry.id, entries: [entry] } : { type: "entry", entry };
    return [...blocks, block];
  }, []);
}

/** Newest-first entries grouped by IST calendar day ("Today", "Yesterday", "7 Dec 2026"). */
export function groupTimelineByDay(entries: LeadTimelineEntry[], now: Date = new Date()): LeadTimelineDay[] {
  const groups = entries.reduce<{ key: string; at: string; entries: LeadTimelineEntry[] }[]>((acc, entry) => {
    const key = istDateString(new Date(entry.at));
    const last = acc[acc.length - 1];
    if (last?.key === key) return [...acc.slice(0, -1), { ...last, entries: [...last.entries, entry] }];
    return [...acc, { key, at: entry.at, entries: [entry] }];
  }, []);
  return groups.map((group) => ({ key: group.key, label: dayLabel(group.key, group.at, now), blocks: toBlocks(group.entries) }));
}

/** Open calls, meetings, tasks and follow-ups, soonest first. */
export function openTimelineItems(entries: LeadTimelineEntry[], limit: number): LeadTimelineEntry[] {
  return entries
    .filter((entry) => entry.isOpen)
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    .slice(0, limit);
}
