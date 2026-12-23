import { CHECKLIST_ORDER_STEP } from "@/constants/tasks/checklist";

// The items in the order the person gave them
export function sortChecklist(items) {
  return [...items].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
}

// Sort order for a new item at the end
export function nextSortOrder(items) {
  return items.length === 0 ? CHECKLIST_ORDER_STEP : Math.max(...items.map((item) => item.sort_order)) + CHECKLIST_ORDER_STEP;
}

// Sort order that puts `movedId` where `targetId` is now: just before it when moving up, just after it when moving
// down. Null when nothing changes
export function orderForDrop(items, movedId, targetId) {
  const sorted = sortChecklist(items);
  const from = sorted.findIndex((item) => item.id === movedId);
  const to = sorted.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return null;
  const target = sorted[to];
  const neighbour = from < to ? sorted[to + 1] : sorted[to - 1];
  if (!neighbour) return from < to ? target.sort_order + CHECKLIST_ORDER_STEP : target.sort_order - CHECKLIST_ORDER_STEP;
  return (target.sort_order + neighbour.sort_order) / 2;
}

export function checklistProgress(items) {
  return { done: items.filter((item) => item.is_done).length, total: items.length };
}
