import type { LeadCall } from "@/features/crm/types/activityTypes";
import type { LeadFollowUp, LeadFollowUpStatus } from "@/features/crm/types/followUpTypes";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";

/** "No answer" keeps the old "didn't respond" status so list filters still work. */
export function followUpStatusForOutcome(outcome: LeadOutcome): LeadFollowUpStatus {
  return outcome === "no_answer" ? "didnt_respond" : "done";
}

/** How many of the latest closed follow-ups / calls in a row were "No answer". */
export function countConsecutiveNoAnswers(followUps: LeadFollowUp[], calls: LeadCall[]): number {
  const closed = [
    ...followUps.filter((row) => row.status !== "pending" && row.outcome),
    ...calls.filter((row) => row.status === "completed" && row.outcome),
  ].sort((a, b) => new Date(b.completed_at ?? b.updated_at).getTime() - new Date(a.completed_at ?? a.updated_at).getTime());

  let count = 0;
  for (const row of closed) {
    if (row.outcome !== "no_answer") break;
    count += 1;
  }
  return count;
}
