import type { TaskDrawerTabId } from "@/features/tasks-management/types/taskDrawer";

/** `?task=DC-142` opens the drawer. */
export const TASK_DRAWER_PARAM = "task";

export const TASK_DETAILS_TAB: { id: TaskDrawerTabId; label: string } = { id: "details", label: "Details" };

export const TASK_DRAWER_TABS: { id: TaskDrawerTabId; label: string }[] = [
  { id: "comments", label: "Comments" },
  { id: "activity", label: "Activity" },
];

export const TASK_ACTIVITY_FIELD_LABELS: Record<string, string> = {
  status: "status",
  title: "title",
  due_at: "due date",
  priority: "priority",
  reviewer_id: "reviewer",
  note: "note",
  reason: "reason",
};

/** Keys typed here belong to the control, not to the drawer shortcuts. */
export const TYPING_SELECTOR = "input, textarea, select, [contenteditable=true], [role=menu], [role=listbox]";

export const CLIENT_NAME_SUFFIX = " (client)";
