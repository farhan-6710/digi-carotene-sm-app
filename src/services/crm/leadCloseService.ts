import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { LeadCloseTarget } from "@/features/crm/types/leadFlowTypes";
import { followUpStatusForOutcome } from "@/features/crm/utils/leadOutcomeUtils";
import { updateLeadCall } from "@/services/crm/leadCallsService";
import { updateLeadFollowUp } from "@/services/crm/leadFollowUpsService";
import { updateLeadMeeting } from "@/services/crm/leadMeetingsService";
import { updateLeadTask } from "@/services/crm/leadTasksService";

/** Marks the call, meeting, task or follow-up done with its outcome. */
export function closeLeadTarget(target: LeadCloseTarget, outcome: LeadOutcome) {
  const done = { status: "completed" as const, outcome };
  if (target.kind === "call") return updateLeadCall(target.id, done);
  if (target.kind === "meeting") return updateLeadMeeting(target.id, done);
  if (target.kind === "task") return updateLeadTask(target.id, done);
  return updateLeadFollowUp(target.id, { status: followUpStatusForOutcome(outcome), outcome });
}
