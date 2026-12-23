import { isOpenStage } from "@/utils/crm/leadStageUtils";
import { formatIstDateTime, isPastDue } from "@/utils/crm/leadListFormatUtils";

const DAY_MS = 86_400_000;

// Open leads without a next follow-up
export function noNextStep(leads) {
  return leads.filter((lead) => isOpenStage(lead.stage) && !lead.next_follow_up_at);
}

// Open leads with nothing logged for `coldAfterDays` days
export function goingCold(leads, coldAfterDays, now = new Date()) {
  const cutoff = now.getTime() - coldAfterDays * DAY_MS;
  return leads.filter(
    (lead) => isOpenStage(lead.stage) && new Date(lead.last_activity_at ?? lead.created_at).getTime() < cutoff,
  );
}

// The leads with the latest activity first
export function recentlyActive(leads, limit) {
  return leads
    .filter((lead) => lead.last_activity_at !== null)
    .sort((a, b) => (b.last_activity_at ?? "").localeCompare(a.last_activity_at ?? ""))
    .slice(0, limit);
}

// Overdue, due today, new uncontacted and meetings, each row with its own actions. Shown in urgency order
export function buildFollowUpSections({ today, onLog, onLogNew, onReschedule }) {
  const followUp = (row, isOverdue) => ({
    id: row.id,
    leadId: row.lead_id,
    name: row.lead?.name ?? "Lead",
    phone: row.lead?.phone_e164 ?? null,
    stage: row.lead?.stage,
    meta: formatIstDateTime(row.due_at) || "No time",
    note: row.note,
    overdue: isOverdue,
    onLog: () => onLog(row),
    onReschedule: () => onReschedule(row),
  });

  return [
    { id: "overdue", title: "Overdue", empty: "Nothing overdue.", rows: today.overdue.map((row) => followUp(row, true)) },
    {
      id: "meetings",
      title: "Meetings today",
      empty: "No meetings today.",
      rows: today.meetings.map((meeting) => ({
        id: meeting.id,
        leadId: meeting.lead_id,
        name: meeting.lead?.name ?? meeting.title,
        phone: meeting.lead?.phone_e164 ?? null,
        stage: meeting.lead?.stage,
        meta: `${meeting.title} · ${meeting.from_time}`,
        onLog: () => onLog(meeting),
      })),
    },
    {
      id: "dueToday",
      title: "Due today",
      empty: "Nothing due today.",
      rows: today.due_today.map((row) => followUp(row, isPastDue(row.due_at))),
    },
    {
      id: "newLeads",
      title: "New, not contacted yet",
      empty: "No new leads waiting for a first call.",
      rows: today.new_leads.map((lead) => ({
        id: lead.id,
        leadId: lead.id,
        name: lead.name,
        phone: lead.phone_e164,
        stage: lead.stage,
        meta: "Never contacted",
        logLabel: "Log first contact",
        onLog: () => onLogNew(lead),
      })),
    },
  ];
}
