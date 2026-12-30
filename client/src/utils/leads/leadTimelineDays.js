import { BUSINESS_TIMEZONE } from "@/constants/crm-settings/crmSettings";
import { istDateString } from "@/utils/leads/istDate";
import { formatIstDate } from "@/utils/leads/leadFormats";
import { addDays } from "@/utils/shared/isoDay";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

const clockFormat = new Intl.DateTimeFormat("en-IN", { timeZone: BUSINESS_TIMEZONE, hour: "numeric", minute: "2-digit" });

// "4:03 pm" in IST — the day itself is shown by the day heading
export function timelineClockLabel(iso) {
  return keepTimeTogether(clockFormat.format(new Date(iso)));
}

function dayLabel(key, iso) {
  const today = istDateString(new Date());
  if (key === today) return "Today";
  if (key === addDays(today, -1)) return "Yesterday";
  if (key === addDays(today, 1)) return "Tomorrow";
  return formatIstDate(iso);
}

// Back-to-back system rows (stage flips, field edits) fold into one block so they do not bury notes
function toBlocks(entries) {
  return entries.reduce((blocks, entry) => {
    const last = blocks[blocks.length - 1];
    if (entry.group === "system" && last?.type === "system") {
      return [...blocks.slice(0, -1), { ...last, entries: [...last.entries, entry] }];
    }
    const block =
      entry.group === "system" ? { type: "system", id: entry.id, entries: [entry] } : { type: "entry", entry };
    return [...blocks, block];
  }, []);
}

// Newest-first entries grouped by IST calendar day ("Today", "Yesterday", "7 Dec 2026")
export function groupTimelineByDay(entries) {
  const groups = entries.reduce((acc, entry) => {
    const key = istDateString(new Date(entry.at));
    const last = acc[acc.length - 1];
    if (last?.key === key) return [...acc.slice(0, -1), { ...last, entries: [...last.entries, entry] }];
    return [...acc, { key, at: entry.at, entries: [entry] }];
  }, []);
  return groups.map((group) => ({ key: group.key, label: dayLabel(group.key, group.at), blocks: toBlocks(group.entries) }));
}

// Open calls, meetings, tasks and follow-ups, soonest first
export function openTimelineItems(entries) {
  return entries
    .filter((entry) => entry.isOpen)
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
}
