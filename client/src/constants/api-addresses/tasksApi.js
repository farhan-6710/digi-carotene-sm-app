import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for tasks. A subtask is a task too, so changing and deleting one works the same
export const TASKS_API = {
  GET_TASKS: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  GET_MY_TASKS: { url: `${BASE}/tasks/mine`, type: REQUEST_TYPE.GET },
  GET_NEEDS_ATTENTION: { url: `${BASE}/tasks/needs-attention`, type: REQUEST_TYPE.GET },
  SEARCH_TASKS: { url: `${BASE}/tasks/search`, type: REQUEST_TYPE.GET },
  GET_CLIENT_TASKS: { url: `${BASE}/tasks/client`, type: REQUEST_TYPE.GET },
  FIND_TASKS_BY_KEY: { url: `${BASE}/tasks/by-key`, type: REQUEST_TYPE.POST },

  // The page of a task is at /tasks/:id, or at its key such as /tasks/DC-12. Its subtasks are at /subtasks
  // and what happened to it at /activity
  GET_TASK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  GET_SUBTASKS: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  GET_TASK_ACTIVITY: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },

  // The checklist of a task is at /tasks/:id/checklist, and one item at /task-checklist-items/:id
  GET_CHECKLIST: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  CREATE_CHECKLIST_ITEM: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  UPDATE_CHECKLIST_ITEM: { url: `${BASE}/task-checklist-items`, type: REQUEST_TYPE.PUT },
  DELETE_CHECKLIST_ITEM: { url: `${BASE}/task-checklist-items`, type: REQUEST_TYPE.DELETE },
  TURN_ITEM_INTO_SUBTASK: { url: `${BASE}/task-checklist-items`, type: REQUEST_TYPE.POST },

  // What blocks a task is at /tasks/:id/dependencies, and one link between two tasks at /task-dependencies/:id
  GET_TASK_DEPENDENCIES: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  ADD_TASK_DEPENDENCY: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  DELETE_TASK_DEPENDENCY: { url: `${BASE}/task-dependencies`, type: REQUEST_TYPE.DELETE },

  // The comments of a task are at /tasks/:id/comments, and one comment at /task-comments/:id.
  // When the member last read them is at /tasks/:id/last-read
  GET_TASK_COMMENTS: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  CREATE_TASK_COMMENT: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  UPDATE_TASK_COMMENT: { url: `${BASE}/task-comments`, type: REQUEST_TYPE.PUT },
  DELETE_TASK_COMMENT: { url: `${BASE}/task-comments`, type: REQUEST_TYPE.DELETE },
  GET_UNREAD_COUNTS: { url: `${BASE}/tasks/unread`, type: REQUEST_TYPE.POST },
  GET_LAST_READ: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  MARK_COMMENTS_READ: { url: `${BASE}/tasks`, type: REQUEST_TYPE.PUT },

  // The files of a task are at /tasks/:id/attachments, a link to upload one at /tasks/:id/upload-link,
  // one file at /task-attachments/:id and a link to open it at /link
  GET_TASK_ATTACHMENTS: { url: `${BASE}/tasks`, type: REQUEST_TYPE.GET },
  CREATE_UPLOAD_LINK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  CREATE_TASK_ATTACHMENT: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  GET_ATTACHMENT_LINK: { url: `${BASE}/task-attachments`, type: REQUEST_TYPE.GET },
  DELETE_TASK_ATTACHMENT: { url: `${BASE}/task-attachments`, type: REQUEST_TYPE.DELETE },

  // One task is at /tasks/:id, with its subtasks at /subtasks, its status at /status, its due time at /due
  // and a copy of it at /copy
  CREATE_TASK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  CREATE_SUBTASK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  COPY_TASK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.POST },
  UPDATE_TASK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.PUT },
  UPDATE_TASK_STATUS: { url: `${BASE}/tasks`, type: REQUEST_TYPE.PUT },
  UPDATE_TASK_DUE: { url: `${BASE}/tasks`, type: REQUEST_TYPE.PUT },
  UPDATE_TASKS_IN_BULK: { url: `${BASE}/tasks/bulk`, type: REQUEST_TYPE.PUT },
  DELETE_TASK: { url: `${BASE}/tasks`, type: REQUEST_TYPE.DELETE },
  DELETE_TASKS: { url: `${BASE}/tasks`, type: REQUEST_TYPE.DELETE },

  // The saved views of the task list: the member's own and those that teammates share
  GET_TASK_SAVED_VIEWS: { url: `${BASE}/task-saved-views`, type: REQUEST_TYPE.GET },
  CREATE_TASK_SAVED_VIEW: { url: `${BASE}/task-saved-views`, type: REQUEST_TYPE.POST },
  DELETE_TASK_SAVED_VIEW: { url: `${BASE}/task-saved-views`, type: REQUEST_TYPE.DELETE },
};
