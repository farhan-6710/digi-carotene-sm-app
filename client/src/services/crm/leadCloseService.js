import { updateLeadCall } from "@/services/crm/leadCallsService";
import { updateLeadFollowUp } from "@/services/crm/leadFollowUpsService";
import { updateLeadMeeting } from "@/services/crm/leadMeetingsService";
import { updateLeadTask } from "@/services/crm/leadTasksService";

/** Marks the call, meeting, task or follow-up done (no outcome required). */
export function closeLeadTarget(target) {
  const done = { status: "completed", outcome: null };
  if (target.kind === "call") return updateLeadCall(target.id, done);
  if (target.kind === "meeting") return updateLeadMeeting(target.id, done);
  if (target.kind === "task") return updateLeadTask(target.id, done);
  return updateLeadFollowUp(target.id, { status: "done", outcome: null });
}
