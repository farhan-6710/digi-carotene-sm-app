import { LEAD_ACTIVITY_PRIORITY_LABELS } from "@/features/crm/constants/leadActivityStatuses";
import { LEAD_MEETING_VENUE_LABELS } from "@/features/crm/constants/leadMeetingVenues";
import { LEAD_OUTCOME_LABELS } from "@/features/crm/constants/leadOutcomes";
import type { CrmLabelHelpers, LeadDetail } from "@/features/crm/types/leadFlowTypes";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { LeadTimelineEntry, LeadTimelineFilter } from "@/features/crm/types/timelineTypes";
import { formatAuditEntry } from "@/features/crm/utils/auditLogUtils";
import { formatIstDateTime, istDueAt } from "@/features/crm/utils/istDateUtils";

const atIso = (date: string, time: string) => istDueAt({ date, time }).toISOString();

function statusText(isOpen: boolean, outcome: LeadOutcome | null): string {
  if (isOpen) return "Open";
  return outcome ? LEAD_OUTCOME_LABELS[outcome] : "Done";
}

function join(parts: (string | null | undefined)[]): string {
  return parts.filter(Boolean).join(" · ");
}

function activityEntries(detail: LeadDetail): LeadTimelineEntry[] {
  const base = { group: "activities" as const };
  const calls = detail.calls.map((call): LeadTimelineEntry => {
    const isOpen = call.status !== "completed";
    return {
      ...base, id: `call-${call.id}`, refId: call.id, kind: "call", isOpen,
      at: atIso(call.start_date, call.start_time), authorId: call.created_by,
      title: `Call · ${call.title}`,
      detail: join([statusText(isOpen, call.outcome), `${call.duration_minutes} min`, call.description]),
    };
  });
  const meetings = detail.meetings.map((meeting): LeadTimelineEntry => {
    const isOpen = meeting.status !== "completed";
    return {
      ...base, id: `meeting-${meeting.id}`, refId: meeting.id, kind: "meeting", isOpen,
      at: atIso(meeting.from_date, meeting.from_time), authorId: meeting.created_by,
      title: `Meeting · ${meeting.title}`,
      detail: join([statusText(isOpen, meeting.outcome), LEAD_MEETING_VENUE_LABELS[meeting.venue], meeting.description]),
      url: meeting.meeting_link ?? undefined,
    };
  });
  const tasks = detail.tasks.map((task): LeadTimelineEntry => {
    const isOpen = task.status !== "completed";
    return {
      ...base, id: `task-${task.id}`, refId: task.id, kind: "task", isOpen,
      at: atIso(task.eta_date, task.eta_time), authorId: task.created_by,
      title: `Task · ${task.title}`,
      detail: join([statusText(isOpen, task.outcome), `${LEAD_ACTIVITY_PRIORITY_LABELS[task.priority]} priority`, task.description]),
    };
  });
  const followUps = detail.followUps.map((followUp): LeadTimelineEntry => {
    const isOpen = followUp.status === "pending";
    return {
      ...base, id: `follow_up-${followUp.id}`, refId: followUp.id, kind: "follow_up", isOpen,
      at: followUp.due_at ?? atIso(followUp.follow_up_date, followUp.follow_up_time),
      authorId: followUp.owner_id, title: "Follow-up",
      detail: join([statusText(isOpen, followUp.outcome), followUp.note]), followUp,
    };
  });
  return [...calls, ...meetings, ...tasks, ...followUps];
}

/** Notes, activities, attachments, stage changes and audit rows, newest first (E6-S3). */
export function buildLeadTimeline(detail: LeadDetail, helpers: CrmLabelHelpers): LeadTimelineEntry[] {
  const notes = detail.notes.map((note): LeadTimelineEntry => ({
    id: `note-${note.id}`, refId: note.id, kind: "note", group: "notes", isOpen: false,
    at: note.created_at, authorId: note.author_id, title: "Note", detail: note.body, note,
  }));
  const attachments = detail.attachments.map((file): LeadTimelineEntry => ({
    id: `attachment-${file.id}`, refId: file.id, kind: "attachment", group: "activities", isOpen: false,
    at: file.created_at, authorId: null, title: `Attachment · ${file.label ?? "Link"}`, detail: null, url: file.url,
  }));
  const stages = detail.stageHistory.map((row): LeadTimelineEntry => ({
    id: `stage-${row.id}`, refId: row.id, kind: "stage", group: "system", isOpen: false,
    at: row.changed_at, authorId: row.changed_by,
    title: row.from_stage
      ? `Stage: ${helpers.stageLabel(row.from_stage)} → ${helpers.stageLabel(row.to_stage)}`
      : `Stage set to ${helpers.stageLabel(row.to_stage)}`,
    detail: row.note,
  }));
  const audit = detail.audit
    .filter((row) => row.field !== "stage")
    .map((row): LeadTimelineEntry => ({
      id: `audit-${row.id}`, refId: row.id, kind: "audit", group: "system", isOpen: false,
      at: row.created_at, authorId: row.actor_id, title: formatAuditEntry(row, helpers), detail: null,
    }));

  return [...notes, ...activityEntries(detail), ...attachments, ...stages, ...audit].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
}

export function filterTimeline(entries: LeadTimelineEntry[], filter: LeadTimelineFilter): LeadTimelineEntry[] {
  return filter === "all" ? entries : entries.filter((entry) => entry.group === filter);
}

export function timelineTimeLabel(entry: LeadTimelineEntry): string {
  return `${formatIstDateTime(entry.at)} IST`;
}
