// Task tables added by the task rebuild (see ../db.ts).

import { TASK_MESSAGE_SELECT } from "@/services/db/messageSelects";

export const TASK_TABLES = {
  /** Task comments (renamed from task_messages in migration 125). */
  TASK_COMMENTS: {
    TABLE: "task_comments",
    SELECT: `parent_comment_id, edited_at, deleted_at, ${TASK_MESSAGE_SELECT}`,
  },
  /** When each team member last read a task's comments (migration 126). */
  TASK_COMMENT_READS: {
    TABLE: "task_comment_reads",
    UNREAD_RPC: "task_unread_counts",
  },
  TASK_DEPENDENCIES: {
    TABLE: "task_dependencies",
    ADD_RPC: "task_add_dependency",
    /** The other task of a link: `depends_on_id` for "blocked by", `task_id` for "blocking". */
    BLOCKED_BY: "id, other:tasks!task_dependencies_depends_on_id_fkey(id, key, title, status, deleted_at)",
    BLOCKING: "id, other:tasks!task_dependencies_task_id_fkey(id, key, title, status, deleted_at)",
    BLOCKERS_OF_MANY: "task_id, other:tasks!task_dependencies_depends_on_id_fkey(id, key, title, status, deleted_at)",
  },
  /** Files on a task or on one of its comments (migration 127). Files are in the private bucket below. */
  TASK_ATTACHMENTS: {
    TABLE: "task_attachments",
    BUCKET: "task-attachments",
    SELECT: "id, task_id, comment_id, storage_path, file_name, mime_type, size_bytes, uploaded_by, created_at, uploader:team_members(member_name)",
  },
} as const;
