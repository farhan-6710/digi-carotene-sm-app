// A blocker holds the task back until it is done or cancelled
export const openBlockers = (blockers) => blockers.filter(({ status }) => status !== "done" && status !== "cancelled");

// "Blocked by DC-3, DC-9" for the open blockers; empty when nothing blocks
export function blockedTooltip(blockers) {
  const keys = openBlockers(blockers).map((blocker) => blocker.key);
  return keys.length > 0 ? `Blocked by ${keys.join(", ")}` : "";
}
