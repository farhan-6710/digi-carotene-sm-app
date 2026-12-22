// Task tables added by the task rebuild (see ../db.js).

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
  /** Files on a task or on one of its comments (migration 127). Files are in the private bucket below. */
  TASK_ATTACHMENTS: {
    TABLE: "task_attachments",
    BUCKET: "task-attachments",
    SELECT: "id, task_id, comment_id, storage_path, file_name, mime_type, size_bytes, uploaded_by, created_at, uploader:team_members(member_name)",
  },
};
