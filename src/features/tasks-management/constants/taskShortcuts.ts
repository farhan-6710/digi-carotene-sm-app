export type TaskShortcut = {
  keys: string[];
  description: string;
  scope: "Anywhere" | "Task drawer" | "Dialogs";
  /** Where the key is handled, so a change finds every place. */
  handledBy: string;
};

/** Every task keyboard shortcut. The `?` sheet lists these; none fire while typing or with a dialog open. */
export const TASK_SHORTCUTS: TaskShortcut[] = [
  { keys: ["Q", "C"], description: "Quick add a task", scope: "Anywhere", handledBy: "QuickAdd" },
  { keys: ["Ctrl/⌘", "K"], description: "Search tasks", scope: "Anywhere", handledBy: "TaskSearch" },
  { keys: ["?"], description: "Show this list of shortcuts", scope: "Anywhere", handledBy: "useTaskShortcuts" },
  { keys: ["J"], description: "Open the next task", scope: "Task drawer", handledBy: "useTaskDrawer" },
  { keys: ["K"], description: "Open the previous task", scope: "Task drawer", handledBy: "useTaskDrawer" },
  { keys: ["Esc"], description: "Close the drawer, a dialog or search", scope: "Dialogs", handledBy: "dialogs and drawer" },
];

export const SHORTCUTS_HELP_KEY = "?";
