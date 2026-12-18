import type { MyDayFollowUp } from "@/features/crm/types/timelineTypes";
import type { MyDayRow, MyDaySectionData, MyDaySectionsProps } from "@/features/crm/types/myDayComponents";
import { formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";

/** Overdue, due today, new uncontacted and meetings, each row with its own actions. Shown in urgency order. */
export function buildMyDaySections({
  overdue,
  dueToday,
  newLeads,
  meetings,
  onLog,
  onLogNew,
  onReschedule,
}: MyDaySectionsProps): MyDaySectionData[] {
  const followUp = (row: MyDayFollowUp, isOverdue: boolean): MyDayRow => ({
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
    { id: "overdue", title: "Overdue", empty: "Nothing overdue.", rows: overdue.map((row) => followUp(row, true)) },
    {
      id: "meetings",
      title: "Meetings today",
      empty: "No meetings today.",
      rows: meetings.map((meeting) => ({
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
      rows: dueToday.map((row) => followUp(row, isPastDue(row.due_at))),
    },
    {
      id: "newLeads",
      title: "New, not contacted yet",
      empty: "No new leads waiting for a first call.",
      rows: newLeads.map((lead) => ({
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
