/** Assignee / reminder / outcome columns every activity update may change. */
export function sharedActivityColumns(input) {
  const cols = {};
  if (input.ownerId !== undefined) cols.owner_id = input.ownerId;
  if (input.reminderMinutes !== undefined) cols.reminder_minutes = input.reminderMinutes;
  if (input.outcome !== undefined) cols.outcome = input.outcome;
  return cols;
}
