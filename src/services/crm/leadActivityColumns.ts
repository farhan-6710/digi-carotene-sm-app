import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";

type SharedActivityInput = {
  ownerId?: string | null;
  reminderMinutes?: number | null;
  outcome?: LeadOutcome | null;
};

/** Assignee / reminder / outcome columns every activity update may change. */
export function sharedActivityColumns(input: SharedActivityInput): Record<string, unknown> {
  const cols: Record<string, unknown> = {};
  if (input.ownerId !== undefined) cols.owner_id = input.ownerId;
  if (input.reminderMinutes !== undefined) cols.reminder_minutes = input.reminderMinutes;
  if (input.outcome !== undefined) cols.outcome = input.outcome;
  return cols;
}
