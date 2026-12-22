// The names of the task data. QUERY_KEYS includes them, so use them from there
export const TASK_QUERY_KEYS = {
  // TASKS is every list of tasks. ALL_TASKS is for the All tasks page, project pages and the Work panel, and
  // NEEDS_ATTENTION for the dashboard. My Tasks can also show the tasks of a teammate
  TASKS: ["tasks"],
  ALL_TASKS: ["tasks", "all"],
  MY_TASKS: (memberId) => ["tasks", "mine", memberId],
  NEEDS_ATTENTION: ["tasks", "needs-attention"],
  TASK_SEARCH: (term) => ["tasks", "search", term],
  CLIENT_TASKS: ["tasks", "client"],

  // The number of unread comments of each task in a list
  UNREAD_COMMENTS: ["tasks", "unread"],
  UNREAD_COMMENTS_OF: (taskIds) => ["tasks", "unread", taskIds],

  // An open task (by its id or key) and its parts. TASK_KEYS is what the task keys in a chat stand for
  OPEN_TASKS: ["tasks", "one"],
  TASK: (idOrKey) => ["tasks", "one", idOrKey],
  SUBTASKS: (taskId) => ["tasks", "subtasks", taskId],
  TASK_COMMENTS: (taskId) => ["tasks", "comments", taskId],
  TASK_ATTACHMENTS: (taskId) => ["tasks", "attachments", taskId],
  TASK_DEPENDENCIES: (taskId) => ["tasks", "dependencies", taskId],
  TASK_KEYS: (keys) => ["tasks", "keys", keys],

  // Not in TASKS: the version of the task loads its activity again, and only its owner changes a checklist
  TASK_ACTIVITY: (taskId, version) => ["task-activity", taskId, version],
  TASK_CHECKLIST: (taskId) => ["task-checklist", taskId],

  // Not in TASKS either: a link to a file works for ten minutes, and the last read time is that of opening the task
  ATTACHMENT_LINK: (attachmentId) => ["task-attachment-link", attachmentId],
  LAST_READ: (taskId) => ["task-last-read", taskId],

  TASK_SAVED_VIEWS: ["task-saved-views"],
};
