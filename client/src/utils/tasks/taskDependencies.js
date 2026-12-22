const CLOSED_STATUSES = ["done", "cancelled"];

/** A blocker still holds the task back unless it is done, cancelled or deleted. */
const isOpenBlocker = (blocker) =>
  !blocker.deleted_at && !CLOSED_STATUSES.includes(blocker.status);

export const openBlockers = (blockers) =>
  blockers.filter(isOpenBlocker);

/** "Blocked by DC-3, DC-9" for the open blockers; empty when nothing blocks. */
export function blockedTooltip(blockers) {
  const keys = openBlockers(blockers).map((blocker) => blocker.key);
  return keys.length > 0 ? `Blocked by ${keys.join(", ")}` : "";
}
