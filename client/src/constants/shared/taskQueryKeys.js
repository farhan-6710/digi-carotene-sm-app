// The names of the task data. QUERY_KEYS includes them, so use them from there
export const TASK_QUERY_KEYS = {
  // TASKS is every list of tasks. ALL_TASKS is for the All tasks page, PROJECT_TASKS for the page of a
  // project, and NEEDS_ATTENTION for the Dashboard. My tasks can also show the tasks of a teammate
  TASKS: ["tasks"],
  ALL_TASKS: ["tasks", "all"],
  PROJECT_TASKS: (projectId) => ["tasks", "project", projectId],
  MY_TASKS: (memberId) => ["tasks", "mine", memberId],
  NEEDS_ATTENTION: ["tasks", "needs-attention"],
  CLIENT_TASKS: ["tasks", "client"],

  // The number of unread comments of each task in a list
  UNREAD_COMMENTS: ["tasks", "unread"],
  UNREAD_COMMENTS_OF: (taskIds) => ["tasks", "unread", taskIds],

  // An open task (by its id or key) and its parts. TASK_KEYS is what the task keys in the comments stand for
  TASK: (idOrKey) => ["tasks", "one", idOrKey],
  SUBTASKS: (taskId) => ["tasks", "subtasks", taskId],
  TASK_COMMENTS: (taskId) => ["tasks", "comments", taskId],
  TASK_FILES: (taskId) => ["tasks", "files", taskId],
  TASK_DEPENDENCIES: (taskId) => ["tasks", "dependencies", taskId],
  TASK_KEYS: (keys) => ["tasks", "keys", keys],

  // Not in TASKS: the version of the task loads its activity again, and only its owner changes a checklist
  TASK_ACTIVITY: (taskId, version) => ["task-activity", taskId, version],
  TASK_CHECKLIST: (taskId) => ["task-checklist", taskId],

  // Not in TASKS either: a new link would load an open preview again
  TASK_FILE_LINKS: (fileId) => ["task-file-links", fileId],

  TASK_SAVED_VIEWS: ["task-saved-views"],
};
