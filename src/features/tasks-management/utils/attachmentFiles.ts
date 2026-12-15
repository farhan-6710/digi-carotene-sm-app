import { MAX_ATTACHMENT_BYTES } from "@/features/tasks-management/constants/attachments";
import type { AttachmentKind, TaskAttachment } from "@/features/tasks-management/types/attachments";

const UNITS = ["B", "KB", "MB", "GB"];

/** 1536 -> "1.5 KB". */
export function formatFileSize(bytes: number): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const text = unit === 0 || value >= 10 ? Math.round(value).toString() : value.toFixed(1);
  return `${text} ${UNITS[unit]}`;
}

/** What the preview should do with a file. */
export function fileKind(mimeType: string | null, fileName: string): AttachmentKind {
  const mime = (mimeType ?? "").toLowerCase();
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime === "application/pdf" || fileName.toLowerCase().endsWith(".pdf")) return "pdf";
  return "file";
}

/** A friendly message when the file is too big or empty; null when it may be uploaded. */
export function fileSizeError(file: { name: string; size: number }): string | null {
  if (file.size === 0) return `"${file.name}" is empty.`;
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return `"${file.name}" is ${formatFileSize(file.size)}. Files can be up to ${formatFileSize(MAX_ATTACHMENT_BYTES)}.`;
  }
  return null;
}

/** Storage path: {task id}/{uuid}-{safe file name}. The first segment is what the bucket policies check. */
export function buildStoragePath(taskId: string, fileName: string, uniqueId: string): string {
  const safe = fileName.replace(/[^\w.-]+/g, "_").slice(-100) || "file";
  return `${taskId}/${uniqueId}-${safe}`;
}

/** The uploader, or manager level, may delete. */
export function canDeleteAttachment(
  attachment: Pick<TaskAttachment, "uploaded_by">,
  viewer: { teamMemberId: string | null; isManager: boolean },
): boolean {
  return viewer.isManager || (Boolean(viewer.teamMemberId) && attachment.uploaded_by === viewer.teamMemberId);
}

/** Comment id -> its files. Files without a comment are left out. */
export function groupByComment(attachments: TaskAttachment[]): Record<string, TaskAttachment[]> {
  return attachments.reduce<Record<string, TaskAttachment[]>>((groups, item) => {
    if (!item.comment_id) return groups;
    return { ...groups, [item.comment_id]: [...(groups[item.comment_id] ?? []), item] };
  }, {});
}
