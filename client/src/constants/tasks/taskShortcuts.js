// Every task keyboard shortcut. The `?` sheet lists these; none fire while typing or with a dialog open
export const TASK_SHORTCUTS = [
  { keys: ["Q", "C"], description: "Quick add a task", scope: "Anywhere" },
  { keys: ["Ctrl/⌘", "K"], description: "Search everything", scope: "Anywhere" },
  { keys: ["?"], description: "Show this list of shortcuts", scope: "Anywhere" },
  { keys: ["J"], description: "Open the next task", scope: "Task drawer" },
  { keys: ["K"], description: "Open the previous task", scope: "Task drawer" },
  { keys: ["Esc"], description: "Close the drawer, a dialog or search", scope: "Dialogs" },
];

// Keys typed here belong to the control, not to the shortcuts
export const TYPING_SELECTOR = "input, textarea, select, [contenteditable=true], [role=menu], [role=listbox]";
