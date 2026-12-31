import { DAY_MS } from "@/constants/shared/time";
import { istDateString, istDueAt } from "@/utils/leads/istDate";
import { formatIstDateTime, isPastDue } from "@/utils/leads/leadFormats";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

const lastContact = (lead) => lead.last_activity_at ?? lead.created_at;
const timeOf = (iso) => new Date(iso).getTime();

// Open leads without a next follow-up
export function noNextStep(leads) {
  return leads.filter((lead) => isOpenStage(lead.stage) && !lead.next_follow_up_at);
}

// Open leads with nothing logged for `coldAfterDays` days, the quietest first
export function goingCold(leads, coldAfterDays, now = new Date()) {
  const cutoff = now.getTime() - coldAfterDays * DAY_MS;
  return leads
    .filter((lead) => isOpenStage(lead.stage) && timeOf(lastContact(lead)) < cutoff)
    .sort((a, b) => timeOf(lastContact(a)) - timeOf(lastContact(b)));
}

// The leads with something logged, the latest first
export function byLastContact(leads) {
  return leads
    .filter((lead) => lead.last_activity_at)
    .sort((a, b) => timeOf(b.last_activity_at) - timeOf(a.last_activity_at));
}

// "Late today" or "12 days late", counted in days of India
function lateText(dueAt) {
  const days = Math.round((timeOf(istDateString()) - timeOf(istDateString(new Date(dueAt)))) / DAY_MS);
  if (days < 1) return "Late today";
  return `${days} day${days === 1 ? "" : "s"} late`;
}

const fromFollowUp = (kind) => (followUp) => {
  const isLate = kind === "late" || isPastDue(followUp.due_at);
  return {
    id: followUp.id,
    kind,
    leadId: followUp.lead_id,
    lead: followUp.lead,
    ownerId: followUp.owner_id,
    dueAt: followUp.due_at,
    when: formatIstDateTime(followUp.due_at) || "No time",
    hint: isLate && followUp.due_at ? lateText(followUp.due_at) : "Follow-up",
    isLate,
    note: followUp.note,
  };
};

const fromMeeting = (meeting) => ({
  id: meeting.id,
  kind: "meeting",
  leadId: meeting.lead_id,
  lead: meeting.lead,
  ownerId: meeting.owner_id,
  when: keepTimeTogether(meeting.from_time),
  hint: "Meeting",
  note: meeting.title,
  result: meeting.description,
});

// Meetings of the same day, the earliest first
const byStart = (a, b) => {
  const startsAt = (meeting) => istDueAt({ date: istDateString(), time: meeting.from_time }).getTime();
  return startsAt(a) - startsAt(b);
};

const fromNewLead = (lead) => ({
  id: lead.id,
  kind: "new",
  leadId: lead.id,
  lead,
  ownerId: lead.owner_id,
  when: "Not contacted yet",
  hint: "New lead",
});

// One row for everything to do on a day, the most urgent first: late, meetings, due today, new leads.
// day: what the API of the Follow-ups page gives
export function buildFollowUpRows(day) {
  return [
    ...day.overdue.map(fromFollowUp("late")),
    ...day.meetings.toSorted(byStart).map(fromMeeting),
    ...day.due_today.map(fromFollowUp("today")),
    ...day.new_leads.map(fromNewLead),
  ];
}

// The rows in the chosen order. leadsById gives the deal values
export function orderFollowUpRows(rows, order, leadsById) {
  if (order === "newest") {
    const late = rows.filter((row) => row.kind === "late");
    return [...late.toReversed(), ...rows.filter((row) => row.kind !== "late")];
  }
  if (order === "value") {
    const valueOf = (row) => leadsById.get(row.leadId)?.expected_value_monthly ?? 0;
    return [...rows].sort((a, b) => valueOf(b) - valueOf(a));
  }
  return rows;
}
