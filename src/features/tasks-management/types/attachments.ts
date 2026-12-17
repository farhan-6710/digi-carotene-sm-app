import type { Task } from "@/features/tasks-management/types/types";

export type AttachmentKind = "image" | "pdf" | "video" | "file";

export type TaskAttachment = {
  id: string;
  task_id: string;
  comment_id: string | null;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number;
  uploaded_by: string | null;
  created_at: string;
  uploader: { member_name: string } | null;
};

export type TaskAttachmentsProps = { task: Task };

export type AttachmentItemProps = {
  attachment: TaskAttachment;
  /** Shows the delete button. */
  canDelete?: boolean;
  onDelete?: (attachment: TaskAttachment) => void;
  /** A delete is in flight: shows a spinner in place of the delete button. */
  isDeleting?: boolean;
  /** Hides who and when (used under a comment, which already says it). */
  compact?: boolean;
};

export type AttachmentPreviewDialogProps = {
  attachment: TaskAttachment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export type FileDropZoneProps = {
  onFiles: (files: File[]) => void;
  /** Shows "Uploading..." and ignores new files. */
  isBusy?: boolean;
  hint?: string;
  label?: string;
};
