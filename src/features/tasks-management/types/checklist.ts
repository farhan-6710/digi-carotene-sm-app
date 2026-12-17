import type { Task } from "@/features/tasks-management/types/types";

export type ChecklistItem = {
  id: string;
  task_id: string;
  title: string;
  is_done: boolean;
  sort_order: number;
  done_at: string | null;
  created_at: string;
};

export type ChecklistProgress = { done: number; total: number };

export type TaskChecklistProps = { task: Task; canEdit: boolean };

export type ChecklistItemRowProps = {
  item: ChecklistItem;
  canEdit: boolean;
  isDragging: boolean;
  /** A write on this item is in flight. */
  isPending: boolean;
  onToggle: (item: ChecklistItem) => void;
  onRename: (item: ChecklistItem, title: string) => void;
  onRemove: (item: ChecklistItem) => void;
  onConvert: (item: ChecklistItem) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDropOn: (id: string) => void;
};
