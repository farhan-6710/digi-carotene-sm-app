import type { DependencyTask } from "@/features/tasks-management/types/dependencies";

const CLOSED_STATUSES: readonly string[] = ["done", "cancelled"];

/** A blocker still holds the task back unless it is done, cancelled or deleted. */
export const isOpenBlocker = (blocker: Pick<DependencyTask, "status" | "deleted_at">): boolean =>
  !blocker.deleted_at && !CLOSED_STATUSES.includes(blocker.status);

export const openBlockers = <T extends Pick<DependencyTask, "status" | "deleted_at">>(blockers: T[]): T[] =>
  blockers.filter(isOpenBlocker);

export const isBlocked = (blockers: Pick<DependencyTask, "status" | "deleted_at">[]): boolean =>
  blockers.some(isOpenBlocker);

/** "Blocked by DC-3, DC-9" for the open blockers; empty when nothing blocks. */
export function blockedTooltip(blockers: Pick<DependencyTask, "key" | "status" | "deleted_at">[]): string {
  const keys = openBlockers(blockers).map((blocker) => blocker.key);
  return keys.length > 0 ? `Blocked by ${keys.join(", ")}` : "";
}
