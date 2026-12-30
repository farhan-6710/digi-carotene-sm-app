import { moveItem } from "@/utils/shared/listOrder";

// The chosen columns of a table and their order, saved in this browser

export function readSavedColumns(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const ids = parsed.filter((item) => typeof item === "string");
    return ids.length > 0 ? ids : null;
  } catch {
    return null;
  }
}

export function saveColumns(storageKey, columnIds) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(columnIds));
  } catch {
    // A full or blocked storage: the choice then lasts until the page is closed
  }
}

// The saved columns that still exist, in the saved order. Hidden columns stay hidden. Without any left: the defaults
export function keepAllowedColumns(savedIds, defaults, allowedIds) {
  const kept = [...new Set(savedIds)].filter((id) => allowedIds.has(id));
  return kept.length > 0 ? kept : defaults.filter((id) => allowedIds.has(id));
}

// The columns with one of them moved a place to the left or right
export function moveColumnId(columnIds, columnId, direction) {
  const index = columnIds.indexOf(columnId);
  const target = direction === "left" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= columnIds.length) return columnIds;
  return moveItem(columnIds, index, target);
}
