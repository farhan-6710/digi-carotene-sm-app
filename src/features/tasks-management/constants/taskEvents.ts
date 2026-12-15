/** Fired after a task is created from the header, so open lists reload. */
export const TASKS_CHANGED_EVENT = "dc:tasks-changed";
export const TASKS_CHANGED_EVENTS = [TASKS_CHANGED_EVENT] as const;

/** Asks the header's Quick add dialog to open, with a phrase and project already filled in. */
export const QUICK_ADD_OPEN_EVENT = "dc:quick-add-open";
