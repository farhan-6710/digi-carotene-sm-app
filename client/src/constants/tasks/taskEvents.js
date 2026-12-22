/** Fired by `refreshTasks`, for the unread numbers, which do not use TanStack Query yet. */
export const TASKS_CHANGED_EVENT = "dc:tasks-changed";
export const TASKS_CHANGED_EVENTS = [TASKS_CHANGED_EVENT];

/** Asks the header's Quick add dialog to open, with a phrase and project already filled in. */
export const QUICK_ADD_OPEN_EVENT = "dc:quick-add-open";

/** Fired when comments changed or were read, so open rows reload their unread counts. */
export const COMMENTS_CHANGED_EVENT = "dc:task-comments-changed";
